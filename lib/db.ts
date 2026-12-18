import dns from 'node:dns';
import mongoose from 'mongoose';

// Certains réseaux (box, FAI, Windows) refusent les requêtes DNS « SRV » utilisées
// par les liens mongodb+srv://. On peut forcer des DNS publics via MONGODB_DNS_SERVERS.
if (process.env.MONGODB_DNS_SERVERS) {
  const servers = process.env.MONGODB_DNS_SERVERS.split(',').map((s) => s.trim()).filter(Boolean);
  dns.setServers(servers);
  dns.promises.setServers(servers); // le pilote MongoDB utilise l'API « promises »
}

// Empêche toute injection d'opérateurs Mongo ($gt, $ne…) via des objets reçus du client.
mongoose.set('sanitizeFilter', true);
mongoose.set('strictQuery', true);

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

const globalForMongoose = globalThis as unknown as { _mongoose?: Cache };
const cache: Cache = globalForMongoose._mongoose ?? { conn: null, promise: null };
globalForMongoose._mongoose = cache;

/** Connexion unique réutilisée entre les requêtes (indispensable en serverless). */
export async function connectDB() {
  if (cache.conn) return cache.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI manquante : ajoutez-la dans .env.local');
  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, { bufferCommands: false, maxPoolSize: 10 });
  }
  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
  return cache.conn;
}
