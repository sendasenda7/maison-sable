# Maison Sable — boutique e-commerce de démonstration

Boutique de maroquinerie artisanale (marque fictive) réalisée par **Senda Denguir** pour son portfolio freelance.
Site complet : catalogue, panier, paiement Stripe (mode test), comptes clients, back-office, en **français, anglais et arabe** (mise en page de droite à gauche), avec une **scène 3D** sur l'accueil.

> Boutique de démonstration : aucun achat réel. Stripe n'accepte ici que des clés de test.

---

## Sommaire

1. [Stack technique](#stack-technique)
2. [Fonctionnalités](#fonctionnalités)
3. [Installation en local](#installation-en-local)
4. [Variables d'environnement](#variables-denvironnement)
5. [Base de données et seed](#base-de-données-et-seed)
6. [Paiement Stripe en mode test](#paiement-stripe-en-mode-test)
7. [Identifiants de démonstration](#identifiants-de-démonstration)
8. [E-mails avec Resend](#e-mails-avec-resend-gratuit)
9. [Déploiement sur Vercel](#déploiement-sur-vercel)
10. [Sécurité](#sécurité)
11. [Structure du projet](#structure-du-projet)
12. [Personnaliser la boutique](#personnaliser-la-boutique)

---

## Stack technique

| Domaine | Outils |
|---|---|
| Framework | Next.js 14 (App Router), React 18, TypeScript strict |
| Style | Tailwind CSS, polices auto-hébergées (Bodoni Moda, Jost, Noto Naskh Arabic) |
| Animations | Framer Motion (apparitions, parallaxe, cartes 3D inclinables, tiroir panier, transitions de pages) |
| 3D | Three.js, React Three Fiber, Drei — modèle `.glb` du sac Héloïse généré gratuitement avec TRELLIS (licence MIT), compressé en Draco + WebP (≈ 200 Ko) |
| Données | MongoDB Atlas + Mongoose |
| Authentification | NextAuth (e-mail + mot de passe, rôles `client` et `admin`), bcrypt |
| Paiement | Stripe Checkout (mode test) + webhook signé |
| Validation | Zod côté serveur, messages en français |
| Graphiques | Recharts |
| Images admin | Vercel Blob en production, dossier `public/uploads` en local |

## Fonctionnalités

**Boutique**
- Accueil « magazine de mode » : couverture avec le sac Héloïse en 3D réaliste (éclairage studio, logo net) qui réagit à la souris et au défilement, bandeau d'arguments, catégories, nouveautés en carrousel, section atelier, avis de vrais clients (section masquée tant qu'il n'y en a aucun), newsletter avec e-mail de bienvenue.
- Catalogue : filtres (catégorie, prix, couleur, cuir), tri, recherche instantanée, pagination. Tous les filtres sont dans l'adresse de la page : on peut partager une sélection.
- Fiche produit : galerie avec vignettes, zoom loupe et plein écran, pastilles de couleur (les photos changent avec la couleur), stock affiché, onglets Description / Dimensions / Entretien, bouton favoris, **avis clients** avec note moyenne (seuls les acheteurs peuvent noter), produits similaires, données structurées `Product` avec note.
- Panier : tiroir latéral et page dédiée, quantités, champ code promo (vérifié par le serveur, aucun code affiché sur le site), barre de progression vers la livraison offerte (80 €).
- **Codes promo** : chaque nouveau client (compte ou newsletter) reçoit par e-mail un code unique de -10 %, valable 30 jours, utilisable une fois et réservé à son adresse. Date d'expiration et conditions sont indiquées dans l'e-mail, dans le panier et dans « Mon compte ». L'admin peut créer ses propres codes (pourcentage, date, nombre d'utilisations, minimum d'achat, client ciblé).
- Commande : page dédiée (coordonnées, adresse pré-remplie pour les clients connectés) avec **deux modes de paiement** : en ligne par carte (Stripe Checkout) ou **à la livraison** (téléphone obligatoire, stock réservé immédiatement). Page de confirmation, panier vidé automatiquement, **e-mail de confirmation**.
- Compte client : inscription (e-mail de bienvenue), connexion, **mot de passe oublié** (lien par e-mail valable 1 h), historique des commandes avec **suivi du colis** (étapes, transporteur, lien de suivi), carnet d'adresses.
- **Favoris** : cœur sur chaque produit, page `/favoris`, compteur dans l'en-tête (liste gardée dans le navigateur).
- **E-mails transactionnels** (Resend) en 3 langues : bienvenue, confirmation de commande, expédition avec numéro de suivi, livraison (invitation à laisser un avis), annulation, réinitialisation du mot de passe, newsletter.
- Pages : À propos, FAQ, Livraison et retours, Contact, Mentions légales, CGV, Crédits photos, 404 personnalisée.
- 3 langues (`/fr`, `/en`, `/ar`), langue détectée automatiquement puis mémorisée.

**Back-office (`/admin`, rôle admin uniquement, en français)**
- Statistiques : chiffre d'affaires, commandes, panier moyen, graphique du CA sur 30 jours, commandes par statut.
- Le chiffre d'affaires ne compte que les commandes **payées et non annulées** : paiement en ligne validé, ou paiement à la livraison une fois la commande « livrée ».
- Produits : ajout, modification, suppression, textes dans les 3 langues, couleurs et stock, envoi d'images.
- Commandes : filtre, mode de paiement affiché, numéro de suivi demandé au passage à « Expédiée » (Colissimo, Chronopost, DHL, Aramex, Rapid-Poste, coursier), e-mail automatique au client à l'expédition, la livraison et l'annulation, changement de statut (en ligne : payée → préparée → expédiée → livrée ; à la livraison : confirmée → préparée → expédiée → livrée). Une annulation remet les articles en stock.
- Avis clients : publier, masquer ou supprimer.
- Codes promo : liste (utilisations, expiration, état), création, désactivation.
- Alertes de stock bas (3 pièces ou moins).

**Qualité**
- Mobile d'abord, mise en page pensée pour 375, 768 et 1440 px. Menu burger animé.
- `prefers-reduced-motion` respecté partout : animations coupées et scène 3D remplacée par une photo.
- Accessibilité : contrastes AA, navigation au clavier (focus visible, piège de focus dans le panier), labels, textes alternatifs, lien d'évitement.
- SEO : métadonnées par page et par langue, `hreflang`, Open Graph 1200×630, `sitemap.xml`, `robots.txt`, données structurées Product et FAQ.
- Performance : `next/image` (AVIF/WebP), images sources toutes < 300 Ko, polices locales, scène 3D chargée en différé et mise en pause hors écran, cache des requêtes catalogue.

---

## Installation en local

Prérequis : **Node.js 18.18 ou plus récent**, un compte **MongoDB Atlas** (gratuit) et un compte **Stripe** (gratuit, mode test).

```bash
# 1. Installer les dépendances
npm install

# 2. Créer le fichier d'environnement
cp .env.example .env.local
#    puis remplir les valeurs (voir ci-dessous)

# 3. Remplir la base de démonstration
npm run seed

# 4. Lancer le site
npm run dev
```

Le site est alors sur http://localhost:3000 (redirection automatique vers `/fr`, `/en` ou `/ar`).

Autres commandes : `npm run build` (build de production), `npm run start`, `npm run lint`, `npm run typecheck`.

## Variables d'environnement

Toutes les clés secrètes sont dans `.env.local`, qui n'est **jamais** versionné. Le modèle complet est dans `.env.example`.

| Variable | Obligatoire | Rôle |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | oui | URL publique du site, sans `/` final (`http://localhost:3000` en local) |
| `MONGODB_URI` | oui | Chaîne de connexion MongoDB Atlas |
| `NEXTAUTH_SECRET` | oui | Clé de chiffrement des sessions. Générer avec `openssl rand -base64 32` |
| `NEXTAUTH_URL` | oui | Même valeur que `NEXT_PUBLIC_SITE_URL` |
| `STRIPE_SECRET_KEY` | oui | Clé secrète Stripe **de test** (`sk_test_…`). Une clé réelle est refusée |
| `STRIPE_WEBHOOK_SECRET` | oui | Secret du webhook (`whsec_…`) |
| `BLOB_READ_WRITE_TOKEN` | en production | Envoi d'images depuis l'admin sur Vercel |
| `RESEND_API_KEY` | pour envoyer les e-mails | Clé API Resend. Vide : les e-mails s'affichent dans la console |
| `EMAIL_FROM` | non | Expéditeur (`Maison Sable <onboarding@resend.dev>` par défaut) |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | non | Identifiants du compte admin créé par le seed |

## Base de données et seed

1. Sur [MongoDB Atlas](https://www.mongodb.com/atlas), créez un cluster **M0 (gratuit)**.
2. *Database Access* : créez un utilisateur avec un mot de passe fort.
3. *Network Access* : autorisez votre IP (et `0.0.0.0/0` pour Vercel).
4. *Connect → Drivers* : copiez l'URI dans `MONGODB_URI`, en ajoutant le nom de base `maison-sable` avant le `?`.
5. Lancez `npm run seed`.

Le seed crée :
- **17 produits** en 4 catégories, dont la pièce signature Héloïse (sacs, pochettes, portefeuilles, ceintures), avec textes en 3 langues ;
- un compte **admin** et un compte **client** ;
- **26 commandes d'exemple** réparties sur 30 jours, pour que les graphiques du tableau de bord ne soient pas vides (marquées « démo » dans l'admin).

⚠ Le seed **remet la boutique à zéro** : produits, commandes, avis et codes promo sont effacés puis recréés (les comptes sont conservés). Il peut être relancé à tout moment.

## Paiement Stripe en mode test

1. Sur le [tableau de bord Stripe](https://dashboard.stripe.com/test/apikeys), en **mode test**, copiez la clé secrète `sk_test_…` dans `STRIPE_SECRET_KEY`.
2. Webhook en local avec la [CLI Stripe](https://stripe.com/docs/stripe-cli) :
   ```bash
   stripe login
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   Copiez le secret `whsec_…` affiché dans `STRIPE_WEBHOOK_SECRET`, puis redémarrez `npm run dev`.

   Sans la CLI, la commande est quand même confirmée : la page de confirmation vérifie le paiement directement auprès de Stripe.

**Cartes de test** (date d'expiration future, CVC et code postal au choix) :

| Carte | Résultat |
|---|---|
| `4242 4242 4242 4242` | Paiement accepté |
| `4000 0025 0000 3155` | Authentification 3D Secure demandée |
| `4000 0000 0000 9995` | Refus : fonds insuffisants |
| `4000 0000 0000 0002` | Refus générique |

Codes promo créés par le seed (ils ne sont affichés nulle part sur le site) :

| Code | Remise | Conditions |
|---|---|---|
| `PORTFOLIO15` | -15 % | dès 100 € d'achat, pour tous, valable 1 an |
| `BIENVENUE-CAMILLE` | -10 % | une seule fois, réservé à `client@maison-sable.demo`, valable 30 jours |

Un code est consommé au moment de la commande et rendu si la commande est annulée ou le paiement abandonné. La livraison est offerte dès 80 € après remise, sinon 5,90 €.

## Identifiants de démonstration

Créés par `npm run seed` (ils n'apparaissent nulle part dans l'interface) :

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Admin | `admin@maison-sable.demo` | `MaisonSable-Admin-2026` |
| Client | `client@maison-sable.demo` | `MaisonSable-Client-2026` |

Le compte admin arrive directement sur `/admin` après connexion. Pour une démo publique, changez le mot de passe admin avec `SEED_ADMIN_PASSWORD` avant de lancer le seed.

## E-mails avec Resend (gratuit)

1. Créez un compte sur [resend.com](https://resend.com) (offre gratuite : 3 000 e-mails par mois).
2. *API Keys → Create API Key* (permission « Sending access »), puis copiez la clé dans `RESEND_API_KEY`.
3. Sans domaine vérifié, gardez `EMAIL_FROM=Maison Sable <onboarding@resend.dev>`. Resend n'envoie alors **qu'à l'adresse e-mail de votre compte Resend** : créez vos comptes de test avec cette adresse.
4. Avec votre propre nom de domaine : *Domains → Add Domain*, ajoutez les enregistrements DNS indiqués, puis mettez par exemple `EMAIL_FROM=Maison Sable <commandes@votre-domaine.com>`. Les e-mails partent alors vers n'importe quelle adresse.

Sans clé, rien ne casse : chaque e-mail est affiché dans le terminal de `npm run dev`. Les commandes d'exemple du seed n'envoient jamais d'e-mail (adresses fictives).

## Déploiement sur Vercel

1. Poussez le projet sur GitHub, puis importez le dépôt sur [vercel.com/new](https://vercel.com/new) (Next.js est détecté automatiquement).
2. *Settings → Environment Variables* : ajoutez toutes les variables du tableau ci-dessus, avec `NEXT_PUBLIC_SITE_URL` et `NEXTAUTH_URL` égales à l'URL Vercel (ex. `https://maison-sable.vercel.app`).
3. *Storage → Blob → Create* : liez le stockage au projet. `BLOB_READ_WRITE_TOKEN` est ajouté automatiquement.
4. Dans Stripe (mode test) : *Développeurs → Webhooks → Ajouter un endpoint* :
   - URL : `https://VOTRE-DOMAINE/api/webhooks/stripe`
   - Événements : `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`
   - Copiez le secret de signature dans `STRIPE_WEBHOOK_SECRET` sur Vercel.
5. Redéployez. Lancez `npm run seed` une fois depuis votre ordinateur, avec le `MONGODB_URI` de production dans `.env.local`.

## Sécurité

- **Prix calculés côté serveur** : le navigateur n'envoie que l'identifiant, la couleur et la quantité. Prix, remise et livraison sont recalculés depuis la base.
- **Stock vérifié** avant le paiement, puis décrémenté de façon atomique : à la confirmation Stripe (en ligne) ou dès la commande (à la livraison). Remis en stock en cas d'annulation.
- **Confirmation d'une commande à la livraison** protégée par un jeton secret aléatoire dans l'adresse (comparaison à temps constant).
- **Webhook Stripe signé** : une commande ne passe « payée » qu'après vérification de la signature, ou après confirmation directe auprès de Stripe. Le traitement est idempotent (pas de double décrément).
- **Clés de test uniquement** : le serveur refuse toute clé Stripe qui ne commence pas par `sk_test_`.
- **Validation Zod** de toutes les entrées côté serveur, protection contre l'injection d'opérateurs MongoDB (`sanitizeFilter`), recherche échappée.
- **Mots de passe** hachés avec bcrypt (coût 12), jamais renvoyés par l'API. Temps de réponse constant à la connexion. Inscription toujours en rôle `client`.
- **Rôles vérifiés deux fois** : par le middleware, puis dans chaque route API et dans la mise en page admin.
- **Chaque client ne voit que ses propres commandes et adresses.**
- **Protection CSRF** : les requêtes qui modifient des données doivent venir du site lui-même.
- **Limitation de débit** sur connexion, inscription, mot de passe oublié, paiement, avis, contact et newsletter.
- **Mot de passe oublié** : jeton aléatoire de 256 bits, seule son empreinte SHA-256 est stockée, valable 1 h, utilisable une seule fois, supprimé automatiquement à l'expiration. Même réponse que le compte existe ou non.
- **Codes promo** vérifiés en base à chaque commande (existence, date, nombre d'utilisations, adresse e-mail, minimum), consommés de façon atomique, limités à 10 essais par minute contre la devinette de codes. Codes générés aléatoirement (6 caractères sans caractères ambigus).
- **Avis** : réservés aux clients connectés ayant acheté le produit (vérifié côté serveur), un seul avis par produit, nom publié réduit à « Prénom N. », modération dans l'admin.
- **En-têtes de sécurité** : CSP stricte, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- **Envoi d'images** : réservé aux admins, 2 Mo maximum, type vérifié sur le contenu binaire du fichier (pas seulement l'extension), nom de fichier aléatoire.
- **Redirections** de connexion limitées aux adresses internes du site.
- Formulaire de contact protégé par un champ piège anti-robots.

> Limite connue : la limitation de débit est stockée en mémoire, donc propre à chaque instance serverless. Pour un vrai site à fort trafic, utilisez un stockage partagé (Upstash Redis, Vercel KV).

## Structure du projet

```
app/
  [locale]/            Pages publiques en fr, en, ar (accueil, collection, produit, panier, compte…)
  admin/               Back-office (tableau de bord, produits, commandes)
  api/                 Routes serveur (checkout, webhook Stripe, auth, admin, compte, contact…)
  sitemap.ts, robots.ts, icon.svg
components/
  three/               Scène 3D de l'accueil (sac en cuir procédural)
  motion/              Reveal (apparition), Parallax, TiltCard (effet 3D léger)
  cart/, product/, catalog/, home/, account/, admin/, layout/, ui/
lib/
  i18n/                Dictionnaires fr/en/ar, contenus des pages, formats
  models/              Schémas Mongoose (Product, User, Order, messages)
  auth.ts, stripe.ts, orders.ts, products.ts, pricing.ts, validation.ts, seo.ts…
scripts/
  seed.ts, products-data.ts
public/images/         Photos WebP (produits et site)
middleware.ts          Langue + protection des espaces client et admin
```

## Personnaliser la boutique

- **Couleurs et typographies** : `tailwind.config.ts` et `lib/fonts.ts`.
- **Textes de l'interface** : `lib/i18n/dictionaries/fr.ts` (puis `en.ts`, `ar.ts`).
- **Pages de contenu** (À propos, FAQ, CGV…) : `lib/i18n/pages.ts`.
- **Produits de départ** : `scripts/products-data.ts`, puis `npm run seed`.
- **Codes promo, seuil de livraison offerte** : `lib/pricing.ts`.
- **Modèle 3D** : remplacez `public/models/sac-heloise.glb` (format GLB, idéalement < 3 Mo). La position du logo se règle dans `components/three/model.ts`.
- **Crédits photos** : `lib/credits.ts`. Quatre photos (Cabas Lou, Sac Nina, Cartable Iris, Baguette Dune) ont été fournies sans nom d'auteur : renseignez leur source exacte avant une mise en ligne publique.

---

Réalisé par **Senda Denguir** — développeuse web freelance.

## Vitesse : développement ou production

- `npm run dev` utilise **Turbopack**. La première visite de chaque page la compile (environ 1 s, plus longtemps pour l'accueil et sa scène 3D), puis elle s'affiche instantanément. En cas de souci, `npm run dev:webpack` relance l'ancien compilateur, plus lent.
- Pour juger la **vraie vitesse** du site, utilisez la version de production : `npm run build` puis `npm start`. C'est ce que servira Vercel.
- **Région MongoDB Atlas** : choisissez une région proche, par exemple Paris (eu-west-3) ou Francfort (eu-central-1) depuis le Maghreb ou l'Europe. Sur Vercel, réglez la région des fonctions (Settings → Functions) au plus près du cluster. Une base sur un autre continent ajoute plusieurs centaines de millisecondes à chaque requête.
- Le catalogue est mis en cache 5 minutes et revalidé dès qu'un produit change dans l'admin. Seules la première lecture et les pages personnelles (compte, admin, commande) interrogent la base.
