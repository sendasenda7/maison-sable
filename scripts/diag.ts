/**
 * Diagnostic de vitesse de la base : npm run diag
 * Mesure le temps de connexion à MongoDB Atlas puis la durée d'un aller-retour.
 */
import { config } from 'dotenv';
config({ path: '.env.local' });

async function main() {
  const { connectDB } = await import('../lib/db');
  const t0 = Date.now();
  const mongoose = await connectDB();
  console.log(`Connexion à la base : ${Date.now() - t0} ms (une seule fois au démarrage)`);

  const admin = mongoose.connection.db!.admin();
  const times: number[] = [];
  for (let i = 0; i < 5; i++) {
    const t = Date.now();
    await admin.ping();
    times.push(Date.now() - t);
  }
  const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
  console.log(`Aller-retour vers la base : ${times.join(' / ')} ms (moyenne ${avg} ms)`);
  if (avg < 60) console.log('→ Très bien : la base est proche.');
  else if (avg < 150) console.log('→ Correct, mais une région plus proche serait plus rapide.');
  else console.log('→ Lent : le cluster est loin. Recréez-le dans une région proche (Paris eu-west-3 ou Francfort eu-central-1).');
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error('Erreur :', e.message);
  process.exit(1);
});
