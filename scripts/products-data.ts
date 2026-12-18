/**
 * Les 17 produits de démonstration (4 catégories, dont la pièce signature Héloïse), en français, anglais et arabe.
 * Prix en centimes. Images dans /public/images/produits.
 */
type L = { fr: string; en: string; ar: string };
type SeedProduct = {
  slug: string;
  name: L;
  description: L;
  care: L;
  category: 'sacs' | 'pochettes' | 'portefeuilles' | 'ceintures';
  leather: 'lisse' | 'graine' | 'tresse' | 'vegetal';
  price: number;
  variants: { color: string; stock: number; images: string[] }[];
  dimensions: { width?: number; height?: number; depth?: number; weight?: number };
  isNewArrival: boolean;
};

const img = (name: string) => `/images/produits/${name}.webp`;

const CARE: Record<'sac' | 'petit' | 'ceinture', L> = {
  sac: {
    fr: 'Dépoussiérez avec un chiffon doux et sec. Deux fois par an, nourrissez le cuir avec une crème incolore. Rangez le sac rembourré de papier, dans son pochon, à l’abri de la lumière directe.',
    en: 'Dust with a soft, dry cloth. Twice a year, nourish the leather with a colourless cream. Store the bag stuffed with paper, in its dust bag, away from direct light.',
    ar: 'امسح الغبار بقطعة قماش ناعمة وجافة. مرتين في السنة، غذِّ الجلد بكريم عديم اللون. احفظ الحقيبة محشوّة بالورق داخل كيسها، بعيدًا عن الضوء المباشر.',
  },
  petit: {
    fr: 'Évitez de surcharger la pièce pour qu’elle garde sa forme. Un passage de chiffon sec suffit au quotidien ; une goutte de crème incolore une fois par an.',
    en: 'Avoid overfilling the piece so it keeps its shape. A dry cloth is enough day to day; a drop of colourless cream once a year.',
    ar: 'تجنّب ملء القطعة أكثر من اللازم لتحافظ على شكلها. تكفي قطعة قماش جافة يوميًا، وقطرة من كريم عديم اللون مرة في السنة.',
  },
  ceinture: {
    fr: 'Suspendez la ceinture ou roulez-la sans la plier. Essuyez la boucle avec un chiffon sec. Nourrissez le cuir une fois par an.',
    en: 'Hang the belt or roll it without folding. Wipe the buckle with a dry cloth. Nourish the leather once a year.',
    ar: 'علّق الحزام أو لفّه دون طيّه. امسح الإبزيم بقطعة قماش جافة. غذِّ الجلد مرة في السنة.',
  },
};

export const PRODUCTS: SeedProduct[] = [
  // ───────── Sacs ─────────
  {
    slug: 'sac-heloise',
    name: { fr: 'Sac à main Héloïse', en: 'Héloïse Top-Handle Bag', ar: 'حقيبة اليد إيلويز' },
    description: {
      fr: 'La pièce signature de la maison. Une silhouette trapèze structurée, une anse arrondie et un fermoir en laiton poli, sur des pieds dorés. Le nom Maison Sable est marqué à chaud à la feuille d’or sur l’avant.',
      en: 'The house’s signature piece. A structured trapeze silhouette, a rounded top handle and a polished brass clasp, on small gold feet. The Maison Sable name is hot-stamped in gold foil on the front.',
      ar: 'القطعة المميزة للدار. تصميم شبه منحرف متماسك، مقبض مستدير ومشبك من النحاس المصقول، على قوائم ذهبية صغيرة. اسم ميزون سابل مطبوع بورق الذهب على الواجهة.',
    },
    care: CARE.sac,
    category: 'sacs',
    leather: 'lisse',
    price: 32000,
    variants: [{ color: 'cognac', stock: 5, images: [img('sac-heloise-1')] }],
    dimensions: { width: 28, height: 22, depth: 13, weight: 720 },
    isNewArrival: true,
  },
  {
    slug: 'cabas-lou',
    name: { fr: 'Cabas Lou', en: 'Lou Tote', ar: 'حقيبة لو' },
    description: {
      fr: 'Un grand cabas souple en cuir tanné aux végétaux, qui se patine magnifiquement. Ses pompons noués et ses anses longues se portent à l’épaule. Il avale un ordinateur 14 pouces, un pull et le reste de la journée.',
      en: 'A large, supple tote in vegetable-tanned leather that develops a beautiful patina. Knotted tassels and long handles for shoulder carry. It fits a 14-inch laptop, a sweater and the rest of your day.',
      ar: 'حقيبة كبيرة ومرنة من جلد مدبوغ نباتيًا تكتسب لمعة رائعة مع الوقت. شراشيب معقودة ومقابض طويلة للحمل على الكتف. تتسع لحاسوب 14 بوصة وسترة وبقية يومك.',
    },
    care: CARE.sac,
    category: 'sacs',
    leather: 'vegetal',
    price: 28900,
    variants: [{ color: 'cognac', stock: 8, images: [img('cabas-lou-1'), img('cabas-lou-2')] }],
    dimensions: { width: 42, height: 34, depth: 14, weight: 780 },
    isNewArrival: true,
  },
  {
    slug: 'sac-nina',
    name: { fr: 'Sac Tressé Nina', en: 'Nina Woven Bag', ar: 'حقيبة نينا المضفورة' },
    description: {
      fr: 'Des lanières de cuir tressées à la main, une à une, et une chaîne dorée pour l’épaule. Nina a la souplesse d’un panier et l’allure d’un sac du soir.',
      en: 'Leather strips hand-woven one by one, with a golden chain for the shoulder. Nina has the softness of a basket and the allure of an evening bag.',
      ar: 'شرائط جلدية مضفورة يدويًا واحدة تلو الأخرى، مع سلسلة ذهبية للكتف. تجمع نينا بين ليونة السلة وأناقة حقيبة السهرة.',
    },
    care: CARE.sac,
    category: 'sacs',
    leather: 'tresse',
    price: 26500,
    variants: [{ color: 'cognac', stock: 5, images: [img('sac-nina-1'), img('sac-nina-2')] }],
    dimensions: { width: 38, height: 28, depth: 10, weight: 690 },
    isNewArrival: true,
  },
  {
    slug: 'cartable-iris',
    name: { fr: 'Cartable Iris', en: 'Iris Satchel', ar: 'حقيبة إيريس' },
    description: {
      fr: 'Un petit cartable structuré en cuir grainé bleu pétrole, fermé par un fermoir en laiton. Une poignée pour la main, une bandoulière amovible pour la journée.',
      en: 'A small structured satchel in teal pebbled leather, closed with a brass clasp. A top handle for the hand, a removable strap for the day.',
      ar: 'حقيبة صغيرة متماسكة من جلد محبب بلون أزرق بترولي، تُغلق بمشبك نحاسي. مقبض لليد وحزام كتف قابل للفصل.',
    },
    care: CARE.sac,
    category: 'sacs',
    leather: 'graine',
    price: 24500,
    variants: [{ color: 'petrole', stock: 3, images: [img('cartable-iris-1'), img('cartable-iris-2')] }],
    dimensions: { width: 26, height: 20, depth: 10, weight: 620 },
    isNewArrival: false,
  },
  {
    slug: 'besace-mona',
    name: { fr: 'Besace Mona', en: 'Mona Crossbody', ar: 'حقيبة مونا الجانبية' },
    description: {
      fr: 'La besace de tous les jours : un rabat net, une bandoulière réglable, une poche intérieure zippée. Son cuir cognac fonce doucement au fil des saisons.',
      en: 'The everyday crossbody: a clean flap, an adjustable strap, an inner zip pocket. Its cognac leather darkens gently over the seasons.',
      ar: 'الحقيبة الجانبية لكل يوم: غطاء أنيق، حزام قابل للتعديل، وجيب داخلي بسحاب. يزداد لون جلدها الكونياك عمقًا مع الفصول.',
    },
    care: CARE.sac,
    category: 'sacs',
    leather: 'lisse',
    price: 21500,
    variants: [{ color: 'cognac', stock: 12, images: [img('besace-mona-1'), img('besace-mona-2')] }],
    dimensions: { width: 24, height: 18, depth: 8, weight: 480 },
    isNewArrival: true,
  },

  // ───────── Pochettes ─────────
  {
    slug: 'baguette-dune',
    name: { fr: 'Baguette Dune', en: 'Dune Baguette', ar: 'حقيبة دون' },
    description: {
      fr: 'Une petite baguette arrondie en cuir sable, à l’anse nouée. Elle se glisse sous le bras et contient l’essentiel : téléphone, clés, rouge à lèvres.',
      en: 'A small rounded baguette in sand leather with a knotted strap. Tuck it under your arm: it holds the essentials — phone, keys, lipstick.',
      ar: 'حقيبة صغيرة مستديرة من جلد بلون الرمل بمقبض معقود. توضع تحت الذراع وتتسع للأساسيات: الهاتف والمفاتيح وأحمر الشفاه.',
    },
    care: CARE.petit,
    category: 'pochettes',
    leather: 'graine',
    price: 19500,
    variants: [{ color: 'sable', stock: 6, images: [img('baguette-dune-1'), img('baguette-dune-2')] }],
    dimensions: { width: 25, height: 13, depth: 9, weight: 340 },
    isNewArrival: true,
  },
  {
    slug: 'pochette-margaux',
    name: { fr: 'Pochette Soir Margaux', en: 'Margaux Evening Clutch', ar: 'حقيبة المساء مارغو' },
    description: {
      fr: 'Une pochette enveloppe fine en cuir expresso, aux coutures ton sur ton. Elle se tient à la main pour un dîner ou se glisse dans un grand sac.',
      en: 'A slim envelope clutch in espresso leather with tone-on-tone stitching. Hold it for dinner or slip it into a larger bag.',
      ar: 'حقيبة يد رفيعة على شكل ظرف من جلد بني داكن بخياطة بنفس اللون. تُحمل باليد في العشاء أو توضع داخل حقيبة أكبر.',
    },
    care: CARE.petit,
    category: 'pochettes',
    leather: 'lisse',
    price: 14500,
    variants: [{ color: 'expresso', stock: 9, images: [img('pochette-margaux-1'), img('pochette-margaux-2')] }],
    dimensions: { width: 28, height: 15, depth: 2, weight: 210 },
    isNewArrival: false,
  },
  {
    slug: 'pochette-clemence',
    name: { fr: 'Pochette Enveloppe Clémence', en: 'Clémence Envelope Pouch', ar: 'حقيبة الظرف كليمانس' },
    description: {
      fr: 'Un rabat en pointe, un soufflet discret, deux couleurs. Clémence range vos papiers, vos cartes ou un carnet, et passe du bureau au voyage.',
      en: 'A pointed flap, a discreet gusset, two colours. Clémence holds your papers, cards or a notebook, from the office to travel.',
      ar: 'غطاء مدبّب وطيّة خفية ولونان. تحفظ كليمانس أوراقك أو بطاقاتك أو دفترًا، من المكتب إلى السفر.',
    },
    care: CARE.petit,
    category: 'pochettes',
    leather: 'lisse',
    price: 9500,
    variants: [
      { color: 'cognac', stock: 7, images: [img('pochette-clemence-cognac-1'), img('pochette-clemence-2')] },
      { color: 'olive', stock: 2, images: [img('pochette-clemence-olive-1'), img('pochette-clemence-2')] },
    ],
    dimensions: { width: 24, height: 15, depth: 3, weight: 180 },
    isNewArrival: true,
  },
  {
    slug: 'trousse-hugo',
    name: { fr: 'Trousse Voyage Hugo', en: 'Hugo Travel Case', ar: 'حقيبة السفر هوغو' },
    description: {
      fr: 'Une trousse rigide à double zip et poignée, doublée de suède. Elle range montre, ceinture et petits objets de voyage sans qu’ils s’entrechoquent.',
      en: 'A structured case with a double zip and handle, lined in suede. It keeps a watch, a belt and small travel items from knocking together.',
      ar: 'حقيبة صلبة بسحاب مزدوج ومقبض، مبطّنة بالشمواه. تحفظ الساعة والحزام وأغراض السفر الصغيرة دون أن تتصادم.',
    },
    care: CARE.petit,
    category: 'pochettes',
    leather: 'lisse',
    price: 16500,
    variants: [{ color: 'cognac', stock: 4, images: [img('trousse-hugo-1'), img('trousse-hugo-2')] }],
    dimensions: { width: 26, height: 11, depth: 14, weight: 520 },
    isNewArrival: false,
  },

  // ───────── Portefeuilles ─────────
  {
    slug: 'portefeuille-anatole',
    name: { fr: 'Portefeuille Anatole', en: 'Anatole Wallet', ar: 'محفظة أناتول' },
    description: {
      fr: 'Un portefeuille deux volets en cuir noir grainé, cousu main au fil rouge. Six emplacements pour cartes et un compartiment billets, dans une épaisseur minimale.',
      en: 'A bifold wallet in black pebbled leather, hand-stitched with red thread. Six card slots and a note compartment, in a minimal thickness.',
      ar: 'محفظة بطيّتين من جلد أسود محبب، مخيطة يدويًا بخيط أحمر. ستة أماكن للبطاقات وجيب للأوراق النقدية، بسماكة رفيعة جدًا.',
    },
    care: CARE.petit,
    category: 'portefeuilles',
    leather: 'graine',
    price: 12000,
    variants: [{ color: 'noir', stock: 10, images: [img('portefeuille-anatole-1'), img('portefeuille-anatole-2')] }],
    dimensions: { width: 11, height: 9, depth: 1.5, weight: 85 },
    isNewArrival: false,
  },
  {
    slug: 'porte-monnaie-come',
    name: { fr: 'Porte-monnaie Côme', en: 'Côme Coin Purse', ar: 'محفظة النقود كوم' },
    description: {
      fr: 'Un porte-monnaie zippé en L, avec un anneau pour l’accrocher à vos clés. Il s’ouvre en grand pour retrouver pièces et cartes d’un coup d’œil.',
      en: 'An L-zip coin purse with a ring to hook onto your keys. It opens wide so you can see coins and cards at a glance.',
      ar: 'محفظة نقود بسحاب على شكل L مع حلقة لتعليقها بمفاتيحك. تنفتح على اتساعها لترى القطع النقدية والبطاقات بنظرة واحدة.',
    },
    care: CARE.petit,
    category: 'portefeuilles',
    leather: 'graine',
    price: 6500,
    variants: [
      { color: 'olive', stock: 2, images: [img('come-olive-1'), img('come-olive-2')] },
      { color: 'noir', stock: 7, images: [img('come-noir-1'), img('come-noir-2')] },
    ],
    dimensions: { width: 12, height: 9, depth: 1.5, weight: 60 },
    isNewArrival: true,
  },
  {
    slug: 'porte-cartes-elie',
    name: { fr: 'Porte-cartes Élie', en: 'Élie Card Holder', ar: 'حامل البطاقات إيلي' },
    description: {
      fr: 'Trois poches, une épaisseur de rien. Élie tient dans une poche de chemise et garde vos cartes essentielles à portée de main.',
      en: 'Three pockets, next to no thickness. Élie fits in a shirt pocket and keeps your essential cards within reach.',
      ar: 'ثلاثة جيوب وسماكة لا تكاد تُذكر. يتسع إيلي في جيب القميص ويُبقي بطاقاتك الأساسية في متناول يدك.',
    },
    care: CARE.petit,
    category: 'portefeuilles',
    leather: 'lisse',
    price: 4500,
    variants: [{ color: 'cognac', stock: 15, images: [img('porte-cartes-elie-1'), img('porte-cartes-elie-2')] }],
    dimensions: { width: 10, height: 7, depth: 0.5, weight: 25 },
    isNewArrival: false,
  },
  {
    slug: 'porte-cartes-lin',
    name: { fr: 'Porte-cartes zippé Lin', en: 'Lin Zip Card Pouch', ar: 'حافظة البطاقات لين' },
    description: {
      fr: 'Une pochette plate zippée en cuir olive, doublée de suède. Cartes, billets et reçus y trouvent leur place, sans épaisseur superflue.',
      en: 'A flat zip pouch in olive leather, lined in suede. Cards, notes and receipts all find their place, with no extra bulk.',
      ar: 'حافظة مسطحة بسحاب من جلد زيتوني، مبطّنة بالشمواه. تجد فيها البطاقات والأوراق النقدية والإيصالات مكانها دون سماكة زائدة.',
    },
    care: CARE.petit,
    category: 'portefeuilles',
    leather: 'graine',
    price: 8500,
    variants: [{ color: 'olive', stock: 11, images: [img('porte-cartes-lin-1'), img('porte-cartes-lin-2')] }],
    dimensions: { width: 18, height: 10, depth: 1, weight: 70 },
    isNewArrival: false,
  },

  // ───────── Ceintures ─────────
  {
    slug: 'ceinture-classique',
    name: { fr: 'Ceinture Classique', en: 'Classic Belt', ar: 'الحزام الكلاسيكي' },
    description: {
      fr: 'Une ceinture de 3,5 cm en cuir cognac, bordée d’une couture sellier et fermée par une boucle en laiton brossé. Elle va aussi bien avec un jean qu’avec un costume.',
      en: 'A 3.5 cm belt in cognac leather, edged with saddle stitching and closed with a brushed brass buckle. It works with jeans as well as a suit.',
      ar: 'حزام بعرض 3.5 سم من جلد الكونياك، بحواف مخيطة بغرزة السرّاجين وإبزيم من النحاس المصقول. يناسب الجينز والبدلة على حد سواء.',
    },
    care: CARE.ceinture,
    category: 'ceintures',
    leather: 'lisse',
    price: 7500,
    variants: [{ color: 'cognac', stock: 14, images: [img('ceinture-classique-1'), img('ceinture-classique-2'), img('ceinture-classique-3')] }],
    dimensions: { width: 3.5, height: 110, weight: 180 },
    isNewArrival: false,
  },
  {
    slug: 'ceinture-expresso',
    name: { fr: 'Ceinture Expresso', en: 'Espresso Belt', ar: 'حزام إسبريسو' },
    description: {
      fr: 'Un cuir grainé brun foncé, une couture contrastée et une boucle en métal argent mat. La ceinture sobre qui accompagne tout le vestiaire.',
      en: 'Dark brown pebbled leather, contrast stitching and a matte silver buckle. The understated belt for the whole wardrobe.',
      ar: 'جلد محبب بني داكن، خياطة متباينة وإبزيم فضي مطفأ. الحزام البسيط الذي يرافق خزانتك بأكملها.',
    },
    care: CARE.ceinture,
    category: 'ceintures',
    leather: 'graine',
    price: 7900,
    variants: [{ color: 'expresso', stock: 3, images: [img('ceinture-expresso-1'), img('ceinture-expresso-2')] }],
    dimensions: { width: 3.5, height: 110, weight: 190 },
    isNewArrival: false,
  },
  {
    slug: 'ceinture-tressee',
    name: { fr: 'Ceinture Tressée', en: 'Braided Belt', ar: 'الحزام المضفور' },
    description: {
      fr: 'Tressée à la main en fines lanières de cuir cognac : on passe l’ardillon où l’on veut, sans trou. Parfaite pour l’été et les tailles qui varient.',
      en: 'Hand-braided from fine cognac leather strips: the prong goes wherever you like, no holes needed. Perfect for summer and changing sizes.',
      ar: 'مضفور يدويًا من شرائط رفيعة من جلد الكونياك: يدخل اللسان أينما تشاء دون ثقوب. مثالي للصيف وللمقاسات المتغيرة.',
    },
    care: CARE.ceinture,
    category: 'ceintures',
    leather: 'tresse',
    price: 8900,
    variants: [{ color: 'cognac', stock: 6, images: [img('ceinture-tressee-1'), img('ceinture-tressee-2')] }],
    dimensions: { width: 3.5, height: 115, weight: 210 },
    isNewArrival: true,
  },
  {
    slug: 'ceinture-fine',
    name: { fr: 'Ceinture Fine', en: 'Slim Belt', ar: 'الحزام الرفيع' },
    description: {
      fr: 'Une ceinture fine de 2 cm en cuir sable, à petite boucle dorée. Elle marque la taille d’une robe ou d’un manteau avec délicatesse.',
      en: 'A slim 2 cm belt in sand leather with a small gold buckle. It delicately defines the waist of a dress or a coat.',
      ar: 'حزام رفيع بعرض 2 سم من جلد بلون الرمل بإبزيم ذهبي صغير. يحدّد خصر الفستان أو المعطف برقّة.',
    },
    care: CARE.ceinture,
    category: 'ceintures',
    leather: 'lisse',
    price: 5900,
    variants: [{ color: 'sable', stock: 9, images: [img('ceinture-fine-1'), img('ceinture-fine-2')] }],
    dimensions: { width: 2, height: 105, weight: 90 },
    isNewArrival: false,
  },
];
