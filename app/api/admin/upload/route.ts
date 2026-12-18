import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { put } from '@vercel/blob';
import { jsonError, requireAdmin, sameOrigin } from '@/lib/http';

export const runtime = 'nodejs';

const MAX_SIZE = 2 * 1024 * 1024;
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

/** Vérifie la signature binaire du fichier : on ne fait pas confiance à l'extension. */
function sniff(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'image/webp';
  return null;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const { error } = await requireAdmin();
  if (error) return error;

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return jsonError('Aucun fichier reçu.');
  if (file.size > MAX_SIZE) return jsonError('Image trop lourde : 2 Mo maximum.');

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type || !TYPES[type]) return jsonError('Format non accepté : JPEG, PNG ou WebP uniquement.');
  const name = `${randomUUID()}.${TYPES[type]}`;

  try {
    // En production (Vercel), le disque est en lecture seule : on utilise Vercel Blob.
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`produits/${name}`, Buffer.from(bytes), { access: 'public', contentType: type });
      return NextResponse.json({ url: blob.url }, { status: 201 });
    }
    if (process.env.VERCEL) return jsonError('Configurez BLOB_READ_WRITE_TOKEN pour envoyer des images en production.', 500);
    const dir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), bytes);
    return NextResponse.json({ url: `/uploads/${name}` }, { status: 201 });
  } catch (e) {
    console.error('[admin/upload]', e);
    return jsonError('Envoi de l’image impossible.', 500);
  }
}
