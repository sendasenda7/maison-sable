/**
 * Remplit la base de démonstration : 16 produits, un compte admin, un compte client
 * et quelques commandes d'exemple pour alimenter les graphiques du tableau de bord.
 *
 * Utilisation : npm run seed
 * ⚠ Efface les produits et les commandes marquées « démo » existants.
 */
import { config } from 'dotenv';
config({ path: '.env.local' });
config();

import dns from 'node:dns';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Product } from '../lib/models/Product';
import { User } from '../lib/models/User';
import { Order } from '../lib/models/Order';
import { Review } from '../lib/models/Review';
import { PasswordReset } from '../lib/models/PasswordReset';
import { Coupon } from '../lib/models/Coupon';
import { PRODUCTS } from './products-data';
import { computeTotals } from '../lib/pricing';
import { REVENUE_STATUSES } from '../lib/catalog';

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@maison-sable.demo';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'MaisonSable-Admin-2026';
const CLIENT_EMAIL = 'client@maison-sable.demo';
const CLIENT_PASSWORD = 'MaisonSable-Client-2026';

async function upsertUser(name: string, email: string, password: string, role: 'admin' | 'client') {
  const passwordHash = await bcrypt.hash(password, 12);
  return User.findOneAndUpdate({ email }, { name, email, passwordHash, role }, { upsert: true, new: true, setDefaultsOnInsert: true });
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI manquante : créez .env.local à partir de .env.example');
  // Contourne les réseaux qui bloquent les requêtes DNS SRV (erreur querySrv ECONNREFUSED).
  if (process.env.MONGODB_DNS_SERVERS) {
    const servers = process.env.MONGODB_DNS_SERVERS.split(',').map((s) => s.trim()).filter(Boolean);
    dns.setServers(servers);
    dns.promises.setServers(servers); // le pilote MongoDB utilise l'API « promises »
  }
  await mongoose.connect(uri);
  console.log('✓ Connecté à MongoDB');

  await Product.deleteMany({});
  const products = await Product.insertMany(
    PRODUCTS.map((p, i) => ({ ...p, createdAt: new Date(Date.now() - (PRODUCTS.length - i) * 3600_000) })),
  );
  console.log(`✓ ${products.length} produits créés`);

  await upsertUser('Admin Maison Sable', ADMIN_EMAIL, ADMIN_PASSWORD, 'admin');
  const client = await upsertUser('Camille Martin', CLIENT_EMAIL, CLIENT_PASSWORD, 'client');
  if (!client.addresses.length) {
    client.addresses.push({ label: 'Maison', fullName: 'Camille Martin', line1: '12 rue des Tanneurs', postalCode: '69002', city: 'Lyon', country: 'FR', isDefault: true });
    await client.save();
  }
  console.log('✓ Comptes admin et client prêts');

  // Le seed repart de zéro : les produits sont recréés, donc les anciennes commandes et les avis
  // (qui pointent vers les anciens produits) sont supprimés aussi.
  await Promise.all([Order.deleteMany({}), Review.deleteMany({}), PasswordReset.deleteMany({}), Coupon.deleteMany({})]);

  // Codes promo de démonstration (jamais affichés sur le site, seulement dans le README).
  const in30days = new Date(Date.now() + 30 * 86400_000);
  await Coupon.create([
    // Code de bienvenue du client de démo, comme celui envoyé par e-mail à chaque nouveau client.
    { code: 'BIENVENUE-CAMILLE', percent: 10, expiresAt: in30days, maxUses: 1, email: CLIENT_EMAIL, kind: 'bienvenue' },
    // Code partagé pour les visiteurs du portfolio (qui ne reçoivent pas d'e-mail) : -15 % dès 100 €.
    { code: 'PORTFOLIO15', percent: 15, minSubtotal: 10000, expiresAt: new Date(Date.now() + 365 * 86400_000), maxUses: 10000, kind: 'manuel' },
  ]);
  console.log('✓ Codes promo créés : BIENVENUE-CAMILLE (client de démo), PORTFOLIO15 (-15 % dès 100 €)');

  // Commandes d'exemple réparties sur 30 jours (pour les graphiques).
  const statuses = [...REVENUE_STATUSES, 'livree', 'livree', 'expediee', 'annulee'] as const;
  // Une commande sur 5 est payée à la livraison (statuts adaptés).
  const codStatuses = ['confirmee', 'preparee', 'expediee', 'livree', 'livree'] as const;
  const orders = [];
  for (let i = 0; i < 26; i++) {
    const count = 1 + (i % 3 === 0 ? 1 : 0);
    const picked = Array.from({ length: count }, (_, k) => products[(i * 5 + k * 7) % products.length]);
    const items = picked.map((p) => ({
      product: p._id,
      slug: p.slug,
      name: p.name.fr,
      color: p.variants[0].color,
      image: p.variants[0].images[0],
      price: p.price,
      quantity: 1,
    }));
    const totals = computeTotals(items, i % 4 === 0 ? { code: `BIENVENUE-DEMO${i}`, percent: 10, minSubtotal: 0 } : null);
    const createdAt = new Date(Date.now() - Math.floor((i * 29) / 25) * 86400_000 - (i % 5) * 3600_000);
    const status = i % 5 === 2 ? codStatuses[i % codStatuses.length] : statuses[i % statuses.length];
    const shipped = status === 'expediee' || status === 'livree';
    orders.push({
      number: `MS-DEMO-${String(i + 1).padStart(3, '0')}`,
      locale: 'fr',
      ...(shipped && {
        carrier: 'colissimo',
        trackingNumber: `6A${String(20261100000 + i * 7919).padStart(11, '0')}`,
        shippedAt: new Date(createdAt.getTime() + 86400_000),
      }),
      ...(status === 'livree' && { deliveredAt: new Date(createdAt.getTime() + 3 * 86400_000) }),
      user: i % 3 === 0 ? client._id : undefined,
      email: i % 3 === 0 ? CLIENT_EMAIL : `client${i}@exemple.fr`,
      items,
      ...totals,
      promoCode: totals.promoCode ?? undefined,
      paymentMethod: i % 5 === 2 ? 'livraison' : 'carte',
      status,
      stockReserved: true,
      paidAt: i % 5 === 2 && codStatuses[i % codStatuses.length] !== 'livree' ? undefined : createdAt,
      shippingAddress: { name: i % 3 === 0 ? 'Camille Martin' : `Client ${i + 1}`, line1: '1 place de la Démo', postalCode: '75001', city: 'Paris', country: 'FR' },
      isDemo: true,
      createdAt,
      updatedAt: createdAt,
    });
  }
  // Insertion directe pour conserver les dates passées (Mongoose réécrirait createdAt).
  await Order.collection.insertMany(orders);
  console.log(`✓ ${orders.length} commandes d'exemple créées`);

  console.log('\nIdentifiants de démonstration :');
  console.log(`  Admin  : ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`  Client : ${CLIENT_EMAIL} / ${CLIENT_PASSWORD}`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error('✗ Échec du seed :', error);
  await mongoose.disconnect();
  process.exit(1);
});
