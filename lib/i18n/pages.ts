import 'server-only';
import type { Locale } from './config';

type Section = { h: string; p: string[] };
type Page = { title: string; intro: string; sections: Section[] };
type Faq = { title: string; intro: string; items: { q: string; a: string }[] };

type Content = {
  about: Page & { quote: string };
  faq: Faq;
  shipping: Page;
  contact: { title: string; intro: string; details: string[] };
  legal: Page;
  cgv: Page;
  credits: { title: string; intro: string; generated: string; stock: string; sourceLabel: string; usage: string };
};

const fr: Content = {
  about: {
    title: 'L’atelier',
    intro: 'Maison Sable est née d’une conviction simple : un bel objet en cuir doit durer assez longtemps pour raconter votre histoire.',
    quote: '« Nous fabriquons peu, pour que chaque pièce vous suive longtemps. »',
    sections: [
      {
        h: 'Le choix du cuir',
        p: [
          'Nous travaillons uniquement du cuir pleine fleur : la couche supérieure de la peau, la plus solide, celle qui garde son grain naturel.',
          'Nos peaux viennent de tanneries européennes. Une partie est tannée aux végétaux, sans chrome, pour une patine plus riche.',
        ],
      },
      {
        h: 'Des petites séries',
        p: [
          'Chaque modèle est produit en séries de quarante pièces numérotées. Quand une série est épuisée, la suivante prend quelques semaines.',
          'Ce rythme nous permet de soigner chaque étape et de ne jamais jeter d’invendus.',
        ],
      },
      {
        h: 'Le point sellier',
        p: [
          'Nos coutures sont faites à la main, au point sellier : deux aiguilles, un seul fil ciré. Si un point casse, les autres tiennent.',
          'Les tranches sont poncées, teintées et lustrées à la main. C’est long, et c’est ce qui fait la différence.',
        ],
      },
    ],
  },
  faq: {
    title: 'Questions fréquentes',
    intro: 'Les réponses aux questions que l’on nous pose le plus souvent.',
    items: [
      { q: 'Quels sont les délais de livraison ?', a: 'Les commandes partent sous 24 à 48 h ouvrées. Comptez ensuite 2 à 4 jours ouvrés en France métropolitaine.' },
      { q: 'La livraison est-elle offerte ?', a: 'Oui, dès 80 € d’achat après remise. En dessous, la livraison suivie coûte 5,90 €.' },
      { q: 'Puis-je retourner un article ?', a: 'Vous avez 30 jours après réception pour nous renvoyer un article non utilisé, dans son emballage d’origine. Le retour est gratuit.' },
      { q: 'Comment entretenir mon cuir ?', a: 'Dépoussiérez avec un chiffon sec. Deux fois par an, appliquez une fine couche de crème nourrissante incolore. Évitez la pluie prolongée et les sources de chaleur.' },
      { q: 'Le cuir va-t-il changer de couleur ?', a: 'Oui, et c’est voulu. Le cuir pleine fleur fonce légèrement et se patine avec la lumière et le toucher.' },
      { q: 'Proposez-vous une garantie ?', a: 'Toutes nos pièces sont garanties 2 ans contre les défauts de fabrication. Nous réparons aussi les coutures au-delà, à prix coûtant.' },
      { q: 'Le paiement est-il sécurisé ?', a: 'Le paiement passe par Stripe, certifié PCI-DSS. Nous ne voyons ni ne stockons jamais vos numéros de carte.' },
      { q: 'Puis-je commander sans créer de compte ?', a: 'Oui. Un compte vous permet simplement de retrouver vos commandes et vos adresses.' },
    ],
  },
  shipping: {
    title: 'Livraison et retours',
    intro: 'Tout ce qu’il faut savoir pour recevoir et, si besoin, renvoyer votre commande.',
    sections: [
      { h: 'Livraison', p: ['Livraison suivie en France, Belgique, Suisse, Luxembourg, Monaco et Tunisie.', 'Offerte dès 80 € d’achat après remise, sinon 5,90 €. Délai indicatif : 2 à 4 jours ouvrés après expédition.'] },
      { h: 'Emballage', p: ['Chaque pièce est glissée dans un pochon en coton, puis dans une boîte en carton recyclé. Pas de plastique.'] },
      { h: 'Retours', p: ['Vous disposez de 30 jours après réception pour retourner un article non porté, avec ses étiquettes.', 'Écrivez-nous depuis la page Contact : nous vous envoyons une étiquette de retour gratuite. Le remboursement est fait sous 7 jours après réception.'] },
      { h: 'Échanges', p: ['Une autre couleur vous tente ? Indiquez-le dans votre demande de retour, nous expédions la nouvelle pièce dès réception de la première.'] },
    ],
  },
  contact: {
    title: 'Contact',
    intro: 'Une question sur une pièce, une commande ou l’entretien de votre cuir ? Écrivez-nous, nous répondons sous 48 h ouvrées.',
    details: ['contact@maison-sable.example', 'Du lundi au vendredi, 9 h – 18 h'],
  },
  legal: {
    title: 'Mentions légales',
    intro: 'Ce site est une boutique de démonstration réalisée dans le cadre d’un portfolio. Aucune vente réelle n’y est conclue.',
    sections: [
      { h: 'Éditrice du site', p: ['Senda Denguir, développeuse web freelance.', 'Contact : via la page Contact du site.'] },
      { h: 'Hébergement', p: ['Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, États-Unis.', 'Base de données : MongoDB Atlas.'] },
      { h: 'Marque fictive', p: ['« Maison Sable » est une marque imaginaire. Toute ressemblance avec une entreprise existante serait fortuite.'] },
      { h: 'Données personnelles', p: ['Les données saisies (compte, adresses, messages) servent uniquement au fonctionnement de la démonstration et ne sont ni revendues ni partagées.', 'Vous pouvez demander leur suppression à tout moment depuis la page Contact.'] },
      { h: 'Cookies', p: ['Le site n’utilise que des cookies techniques : session de connexion et langue choisie. Aucun cookie publicitaire ni de mesure d’audience.'] },
    ],
  },
  cgv: {
    title: 'Conditions générales de vente',
    intro: 'Conditions de démonstration : aucun paiement réel n’est encaissé, le paiement fonctionne en mode test Stripe.',
    sections: [
      { h: '1. Objet', p: ['Les présentes conditions encadrent les commandes passées sur la boutique Maison Sable.'] },
      { h: '2. Prix', p: ['Les prix sont indiqués en euros, toutes taxes comprises. Les frais de livraison sont précisés avant la validation de la commande.'] },
      { h: '3. Commande', p: ['La commande est confirmée après validation du paiement. Un e-mail de confirmation récapitule les articles, le prix et l’adresse de livraison.'] },
      { h: '4. Paiement', p: ['Le paiement est sécurisé par Stripe. Les cartes de test seules sont acceptées sur cette démonstration.'] },
      { h: '5. Livraison', p: ['Les délais sont indicatifs. En cas de retard important, vous pouvez annuler la commande et être remboursé.'] },
      { h: '6. Droit de rétractation', p: ['Vous disposez de 14 jours légaux, étendus à 30 jours par Maison Sable, pour retourner un article sans justification.'] },
      { h: '7. Garantie', p: ['Les articles bénéficient de la garantie légale de conformité et de la garantie contre les vices cachés, ainsi que d’une garantie commerciale de 2 ans.'] },
      { h: '8. Litiges', p: ['En cas de litige, une solution amiable est recherchée en priorité. Le droit français s’applique.'] },
    ],
  },
  credits: {
    title: 'Crédits photos',
    intro: 'Les photos de cette boutique de démonstration proviennent de banques d’images libres de droits ou ont été générées par intelligence artificielle. Aucune ne représente un produit d’une marque existante.',
    generated: 'Image générée par IA pour la démonstration',
    stock: 'Banque d’images libre de droits',
    sourceLabel: 'Source',
    usage: 'Utilisée pour',
  },
};

const en: Content = {
  about: {
    title: 'The workshop',
    intro: 'Maison Sable was born from a simple belief: a beautiful leather object should last long enough to tell your story.',
    quote: '“We make little, so that every piece stays with you for a long time.”',
    sections: [
      { h: 'Choosing the leather', p: ['We only work with full-grain leather: the top layer of the hide, the strongest, which keeps its natural grain.', 'Our hides come from European tanneries. Part of them is vegetable-tanned, chrome-free, for a richer patina.'] },
      { h: 'Small batches', p: ['Each model is made in numbered batches of forty pieces. When a batch sells out, the next one takes a few weeks.', 'This pace lets us care for every step and never throw away unsold stock.'] },
      { h: 'The saddle stitch', p: ['Our seams are hand-sewn with a saddle stitch: two needles, one waxed thread. If one stitch breaks, the others hold.', 'Edges are sanded, dyed and burnished by hand. It takes time, and it makes the difference.'] },
    ],
  },
  faq: {
    title: 'Frequently asked questions',
    intro: 'Answers to the questions we hear most often.',
    items: [
      { q: 'How long does delivery take?', a: 'Orders ship within 1 to 2 business days, then allow 2 to 4 business days in mainland France.' },
      { q: 'Is delivery free?', a: 'Yes, from €80 after discount. Below that, tracked delivery costs €5.90.' },
      { q: 'Can I return an item?', a: 'You have 30 days after delivery to send back an unused item in its original packaging. Returns are free.' },
      { q: 'How do I care for my leather?', a: 'Dust with a dry cloth. Twice a year, apply a thin layer of colourless nourishing cream. Avoid prolonged rain and heat sources.' },
      { q: 'Will the leather change colour?', a: 'Yes, by design. Full-grain leather darkens slightly and develops a patina with light and touch.' },
      { q: 'Do you offer a warranty?', a: 'All pieces carry a 2-year warranty against manufacturing defects. We also repair seams beyond that, at cost.' },
      { q: 'Is payment secure?', a: 'Payment goes through Stripe, which is PCI-DSS certified. We never see or store your card numbers.' },
      { q: 'Can I order without an account?', a: 'Yes. An account simply lets you find your orders and addresses.' },
    ],
  },
  shipping: {
    title: 'Delivery & returns',
    intro: 'Everything you need to know to receive and, if needed, return your order.',
    sections: [
      { h: 'Delivery', p: ['Tracked delivery to France, Belgium, Switzerland, Luxembourg, Monaco and Tunisia.', 'Free from €80 after discount, otherwise €5.90. Estimated 2 to 4 business days after shipping.'] },
      { h: 'Packaging', p: ['Each piece is slipped into a cotton dust bag, then a recycled cardboard box. No plastic.'] },
      { h: 'Returns', p: ['You have 30 days after delivery to return an unworn item with its tags.', 'Write to us from the Contact page: we will send you a free return label. Refunds are issued within 7 days of receipt.'] },
      { h: 'Exchanges', p: ['Fancy another colour? Mention it in your return request and we will ship the new piece as soon as we receive the first.'] },
    ],
  },
  contact: {
    title: 'Contact',
    intro: 'A question about a piece, an order or caring for your leather? Write to us, we reply within 2 business days.',
    details: ['contact@maison-sable.example', 'Monday to Friday, 9am – 6pm (CET)'],
  },
  legal: {
    title: 'Legal notice',
    intro: 'This website is a demo shop built for a portfolio. No real sale takes place.',
    sections: [
      { h: 'Publisher', p: ['Senda Denguir, freelance web developer.', 'Contact: through the site’s Contact page.'] },
      { h: 'Hosting', p: ['Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, USA.', 'Database: MongoDB Atlas.'] },
      { h: 'Fictional brand', p: ['“Maison Sable” is an imaginary brand. Any resemblance to an existing company is coincidental.'] },
      { h: 'Personal data', p: ['Data you enter (account, addresses, messages) is only used to run the demo and is never sold or shared.', 'You can ask for its deletion at any time from the Contact page.'] },
      { h: 'Cookies', p: ['The site only uses technical cookies: sign-in session and chosen language. No advertising or analytics cookies.'] },
    ],
  },
  cgv: {
    title: 'Terms of sale',
    intro: 'Demo terms: no real payment is taken, checkout runs in Stripe test mode.',
    sections: [
      { h: '1. Purpose', p: ['These terms govern orders placed on the Maison Sable shop.'] },
      { h: '2. Prices', p: ['Prices are shown in euros, all taxes included. Delivery costs are shown before the order is confirmed.'] },
      { h: '3. Orders', p: ['An order is confirmed once payment is validated. A confirmation email lists the items, price and delivery address.'] },
      { h: '4. Payment', p: ['Payment is secured by Stripe. Only test cards are accepted on this demo.'] },
      { h: '5. Delivery', p: ['Delivery times are estimates. In case of a significant delay, you may cancel the order and be refunded.'] },
      { h: '6. Right of withdrawal', p: ['You have 14 legal days, extended to 30 days by Maison Sable, to return an item without giving a reason.'] },
      { h: '7. Warranty', p: ['Items are covered by the legal guarantees of conformity and against hidden defects, plus a 2-year commercial warranty.'] },
      { h: '8. Disputes', p: ['In case of dispute, an amicable solution is sought first. French law applies.'] },
    ],
  },
  credits: {
    title: 'Photo credits',
    intro: 'The photos in this demo shop come from royalty-free image libraries or were generated with artificial intelligence. None shows a product from an existing brand.',
    generated: 'AI-generated image for the demo',
    stock: 'Royalty-free image library',
    sourceLabel: 'Source',
    usage: 'Used for',
  },
};

const ar: Content = {
  about: {
    title: 'الورشة',
    intro: 'وُلدت ميزون سابل من قناعة بسيطة: القطعة الجلدية الجميلة يجب أن تدوم طويلًا لتروي قصتك.',
    quote: '«نصنع القليل، لترافقك كل قطعة لسنوات طويلة.»',
    sections: [
      { h: 'اختيار الجلد', p: ['نعمل فقط بالجلد الطبيعي الكامل: الطبقة العليا من الجلد، الأكثر متانة، التي تحتفظ بحبيباتها الطبيعية.', 'تأتي جلودنا من مدابغ أوروبية، وجزء منها مدبوغ نباتيًا دون كروم، للحصول على لمعة أغنى مع الوقت.'] },
      { h: 'دفعات صغيرة', p: ['يُصنع كل نموذج في دفعات مرقّمة من أربعين قطعة. وعندما تنفد دفعة، تستغرق التالية بضعة أسابيع.', 'هذا الإيقاع يسمح لنا بالعناية بكل مرحلة وعدم رمي أي مخزون غير مباع.'] },
      { h: 'غرزة السرّاجين', p: ['خياطتنا يدوية بغرزة السرّاجين: إبرتان وخيط مشمّع واحد. إذا انقطعت غرزة، تبقى الأخريات متماسكة.', 'تُصقل الحواف وتُصبغ وتُلمّع يدويًا. يستغرق ذلك وقتًا، وهو ما يصنع الفرق.'] },
    ],
  },
  faq: {
    title: 'الأسئلة الشائعة',
    intro: 'إجابات عن الأسئلة التي نتلقاها كثيرًا.',
    items: [
      { q: 'ما هي مدة التوصيل؟', a: 'تُشحن الطلبات خلال يوم إلى يومي عمل، ثم يستغرق التوصيل من يومين إلى أربعة أيام عمل داخل فرنسا.' },
      { q: 'هل التوصيل مجاني؟', a: 'نعم، ابتداءً من 80 يورو بعد الخصم. ودون ذلك، تبلغ كلفة التوصيل المتتبَّع 5.90 يورو.' },
      { q: 'هل يمكنني إرجاع منتج؟', a: 'لديك 30 يومًا بعد الاستلام لإرجاع منتج غير مستعمل في تغليفه الأصلي. الإرجاع مجاني.' },
      { q: 'كيف أعتني بالجلد؟', a: 'امسح الغبار بقطعة قماش جافة. مرتين في السنة، ضع طبقة رقيقة من كريم مغذٍّ عديم اللون. تجنّب المطر الطويل ومصادر الحرارة.' },
      { q: 'هل سيتغير لون الجلد؟', a: 'نعم، وهذا مقصود. يغمق الجلد الكامل قليلًا ويكتسب لمعة مع الضوء واللمس.' },
      { q: 'هل تقدمون ضمانًا؟', a: 'جميع قطعنا مضمونة لمدة سنتين ضد عيوب التصنيع، ونصلح الخياطة بعد ذلك بسعر التكلفة.' },
      { q: 'هل الدفع آمن؟', a: 'يتم الدفع عبر Stripe المعتمد وفق معيار PCI-DSS. لا نرى أرقام بطاقتك ولا نخزّنها أبدًا.' },
      { q: 'هل يمكنني الطلب دون إنشاء حساب؟', a: 'نعم. الحساب يتيح لك فقط الاطلاع على طلباتك وعناوينك.' },
    ],
  },
  shipping: {
    title: 'التوصيل والإرجاع',
    intro: 'كل ما تحتاج معرفته لاستلام طلبك، وإرجاعه عند الحاجة.',
    sections: [
      { h: 'التوصيل', p: ['توصيل متتبَّع إلى فرنسا وبلجيكا وسويسرا ولوكسمبورغ وموناكو وتونس.', 'مجاني ابتداءً من 80 يورو بعد الخصم، وإلا 5.90 يورو. المدة التقريبية: من يومين إلى أربعة أيام عمل بعد الشحن.'] },
      { h: 'التغليف', p: ['توضع كل قطعة في كيس قطني، ثم في علبة من الكرتون المعاد تدويره. دون بلاستيك.'] },
      { h: 'الإرجاع', p: ['لديك 30 يومًا بعد الاستلام لإرجاع منتج غير مستعمل مع ملصقاته.', 'راسلنا من صفحة الاتصال وسنرسل لك ملصق إرجاع مجانيًا. يتم الاسترداد خلال 7 أيام من الاستلام.'] },
      { h: 'الاستبدال', p: ['تفضّل لونًا آخر؟ أشر إلى ذلك في طلب الإرجاع، وسنشحن القطعة الجديدة فور استلام الأولى.'] },
    ],
  },
  contact: {
    title: 'اتصل بنا',
    intro: 'سؤال عن قطعة أو طلب أو العناية بالجلد؟ راسلنا، نرد خلال يومَي عمل.',
    details: ['contact@maison-sable.example', 'من الاثنين إلى الجمعة، 9:00 – 18:00'],
  },
  legal: {
    title: 'إشعار قانوني',
    intro: 'هذا الموقع متجر تجريبي أُنجز ضمن معرض أعمال. لا تتم فيه أي عملية بيع حقيقية.',
    sections: [
      { h: 'ناشرة الموقع', p: ['سندة دنقير، مطوّرة مواقع مستقلة.', 'للتواصل: عبر صفحة الاتصال في الموقع.'] },
      { h: 'الاستضافة', p: ['Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789، الولايات المتحدة.', 'قاعدة البيانات: MongoDB Atlas.'] },
      { h: 'علامة وهمية', p: ['«ميزون سابل» علامة تجارية خيالية. أي تشابه مع شركة قائمة هو محض صدفة.'] },
      { h: 'البيانات الشخصية', p: ['تُستخدم البيانات المُدخلة (الحساب، العناوين، الرسائل) لتشغيل النسخة التجريبية فقط، ولا تُباع ولا تُشارك.', 'يمكنك طلب حذفها في أي وقت من صفحة الاتصال.'] },
      { h: 'ملفات تعريف الارتباط', p: ['يستخدم الموقع ملفات تقنية فقط: جلسة تسجيل الدخول واللغة المختارة. لا ملفات إعلانية ولا لقياس الزيارات.'] },
    ],
  },
  cgv: {
    title: 'شروط البيع العامة',
    intro: 'شروط تجريبية: لا يتم تحصيل أي دفعة حقيقية، والدفع يعمل في وضع الاختبار لدى Stripe.',
    sections: [
      { h: '1. الموضوع', p: ['تنظّم هذه الشروط الطلبات المقدّمة في متجر ميزون سابل.'] },
      { h: '2. الأسعار', p: ['الأسعار معروضة باليورو وتشمل جميع الضرائب. تُوضَّح كلفة التوصيل قبل تأكيد الطلب.'] },
      { h: '3. الطلب', p: ['يُؤكَّد الطلب بعد التحقق من الدفع، ويلخّص بريد التأكيد المنتجات والسعر وعنوان التوصيل.'] },
      { h: '4. الدفع', p: ['الدفع مؤمَّن عبر Stripe. لا تُقبل في هذه النسخة إلا بطاقات الاختبار.'] },
      { h: '5. التوصيل', p: ['المواعيد تقريبية. في حال تأخر كبير، يمكنك إلغاء الطلب واسترداد المبلغ.'] },
      { h: '6. حق التراجع', p: ['لديك 14 يومًا قانونيًا، مدّدتها ميزون سابل إلى 30 يومًا، لإرجاع منتج دون تبرير.'] },
      { h: '7. الضمان', p: ['تستفيد المنتجات من الضمان القانوني للمطابقة وضد العيوب الخفية، إضافة إلى ضمان تجاري لمدة سنتين.'] },
      { h: '8. النزاعات', p: ['في حال النزاع، يُبحث أولًا عن حل ودّي. ويُطبَّق القانون الفرنسي.'] },
    ],
  },
  credits: {
    title: 'حقوق الصور',
    intro: 'صور هذا المتجر التجريبي مأخوذة من مكتبات صور حرة الحقوق أو مولّدة بالذكاء الاصطناعي. لا تمثّل أي منها منتجًا لعلامة تجارية قائمة.',
    generated: 'صورة مولّدة بالذكاء الاصطناعي للنسخة التجريبية',
    stock: 'مكتبة صور حرة الحقوق',
    sourceLabel: 'المصدر',
    usage: 'مستخدمة في',
  },
};

const content: Record<Locale, Content> = { fr, en, ar };
export function getPageContent(locale: Locale): Content {
  return content[locale];
}
