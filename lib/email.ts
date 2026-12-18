import 'server-only';
import { formatPrice } from './i18n/format';
import { isLocale, type Locale } from './i18n/config';
import { getDictionary } from './i18n';

/**
 * Envoi d'e-mails transactionnels avec Resend (https://resend.com, offre gratuite).
 * - Avec RESEND_API_KEY : vrai envoi.
 * - Sans clé (développement) : l'e-mail est affiché dans la console du serveur.
 * Un e-mail qui échoue ne bloque jamais la commande : l'erreur est seulement journalisée.
 */

const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const FROM = process.env.EMAIL_FROM || 'Maison Sable <onboarding@resend.dev>';

type Mail = { to: string; subject: string; html: string; text: string };

export async function sendEmail(mail: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`\n──────── E-mail (non envoyé : RESEND_API_KEY absente) ────────\nÀ : ${mail.to}\nObjet : ${mail.subject}\n\n${mail.text}\n──────────────────────────────────────────────────────────────\n`);
    return false;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error(`[email] Resend a refusé l'envoi (${res.status}) :`, await res.text().catch(() => ''));
      return false;
    }
    return true;
  } catch (error) {
    console.error('[email] envoi impossible :', error);
    return false;
  }
}

/* ───────────────────────── Gabarit commun ───────────────────────── */

const colorName = (locale: Locale, c: string) => (getDictionary(locale).colors as Record<string, string>)[c] ?? c;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function layout(locale: Locale, title: string, body: string, cta?: { label: string; href: string }) {
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const align = locale === 'ar' ? 'right' : 'left';
  const L = T[locale];
  return `<!DOCTYPE html><html lang="${locale}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title></head>
<body style="margin:0;background:#EFE6DA;font-family:Helvetica,Arial,sans-serif;color:#2B1D16">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EFE6DA;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FAF7F2;border:1px solid #DCCFBF;border-radius:14px;overflow:hidden" dir="${dir}">
<tr><td style="padding:28px 32px;border-bottom:1px solid #DCCFBF;text-align:center;font-family:Georgia,'Times New Roman',serif;font-size:22px;letter-spacing:6px;color:#2B1D16">MAISON SABLE</td></tr>
<tr><td style="padding:32px;text-align:${align};font-size:15px;line-height:1.6">
<h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:28px;line-height:1.2">${esc(title)}</h1>
${body}
${cta ? `<p style="margin:28px 0 4px"><a href="${cta.href}" style="display:inline-block;background:#9A5B34;color:#FAF7F2;text-decoration:none;padding:14px 26px;border-radius:999px;font-size:13px;${locale === 'ar' ? 'font-size:15px' : 'letter-spacing:1.5px;text-transform:uppercase'}">${esc(cta.label)}</a></p>` : ''}
</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #DCCFBF;font-size:12px;color:#53533A;text-align:center">${esc(L.footer)}<br><a href="${SITE}/${locale}" style="color:#7E4724">${SITE.replace(/^https?:\/\//, '')}</a></td></tr>
</table></td></tr></table></body></html>`;
}

type Item = { name: string; color: string; quantity: number; price: number };

function itemsTable(locale: Locale, items: Item[], totals: { subtotal: number; discount?: number | null; shipping?: number | null; total: number }) {
  const L = T[locale];
  const align = locale === 'ar' ? 'left' : 'right';
  const row = (a: string, b: string, strong = false) =>
    `<tr><td style="padding:6px 0;${strong ? 'font-weight:bold;border-top:1px solid #DCCFBF;padding-top:12px' : ''}">${a}</td><td style="padding:6px 0;text-align:${align};white-space:nowrap;${strong ? 'font-weight:bold;border-top:1px solid #DCCFBF;padding-top:12px' : ''}">${b}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;font-size:14px">
${items.map((i) => row(`${esc(i.name)} <span style="color:#53533A">(${esc(colorName(locale, i.color))}) × ${i.quantity}</span>`, formatPrice(i.price * i.quantity, locale))).join('')}
${row(L.subtotal, formatPrice(totals.subtotal, locale))}
${totals.discount ? row(L.discount, `-${formatPrice(totals.discount, locale)}`) : ''}
${row(L.shipping, totals.shipping ? formatPrice(totals.shipping, locale) : L.free)}
${row(L.total, formatPrice(totals.total, locale), true)}
</table>`;
}

const itemsText = (locale: Locale, items: Item[], total: number) =>
  [...items.map((i) => `• ${i.name} (${colorName(locale, i.color)}) × ${i.quantity} — ${formatPrice(i.price * i.quantity, locale)}`), `${T[locale].total} : ${formatPrice(total, locale)}`].join('\n');

/* ───────────────────────── Textes ───────────────────────── */

const T = {
  fr: {
    couponTitle: 'Votre cadeau de bienvenue',
    couponOff: '-{percent} % sur votre commande',
    couponUntil: 'Valable jusqu’au {date} inclus',
    couponOnce: 'Utilisable une seule fois, réservé à {email}',
    couponMin: 'Dès {amount} d’achat',
    couponHow: 'Saisissez ce code dans le champ « Code promo » du panier ou de la page de commande.',
    couponCta: 'J’en profite',
    footer: 'Maison Sable — maroquinerie artisanale en cuir pleine fleur.',
    subtotal: 'Sous-total', discount: 'Remise', shipping: 'Livraison', free: 'Offerte', total: 'Total',
    welcomeSubject: 'Bienvenue chez Maison Sable',
    welcomeTitle: 'Bienvenue, {name}.',
    welcomeBody: 'Votre compte est prêt. Vous pouvez suivre vos commandes, enregistrer vos adresses et garder vos pièces préférées en favoris.',
    welcomeCta: 'Découvrir la collection',
    orderSubject: 'Commande {number} confirmée',
    orderTitle: 'Merci pour votre commande.',
    orderBodyCard: 'Votre paiement est validé. Nous préparons votre colis et vous écrirons dès son expédition.',
    orderBodyCod: 'Votre commande est enregistrée. Vous réglerez <strong>{total}</strong> au livreur, en espèces ou par carte. Nous vous appellerons avant la livraison.',
    orderNumber: 'Commande n° {number}',
    orderCta: 'Suivre ma commande',
    shippedSubject: 'Votre commande {number} est en route',
    shippedTitle: 'Votre colis est parti.',
    shippedBody: 'Votre commande {number} vient d’être confiée à {carrier}.',
    shippedTracking: 'Numéro de suivi : <strong>{tracking}</strong>',
    shippedCta: 'Suivre le colis',
    deliveredSubject: 'Commande {number} livrée',
    deliveredTitle: 'Votre commande est arrivée.',
    deliveredBody: 'Nous espérons que votre pièce vous plaît. Si vous avez un moment, votre avis aide beaucoup notre atelier.',
    deliveredCta: 'Donner mon avis',
    cancelledSubject: 'Commande {number} annulée',
    cancelledTitle: 'Votre commande a été annulée.',
    cancelledBody: 'La commande {number} a été annulée. Si un paiement a été effectué, il vous sera remboursé sous 5 à 10 jours. Une question ? Répondez simplement à cet e-mail.',
    resetSubject: 'Réinitialiser votre mot de passe',
    resetTitle: 'Nouveau mot de passe',
    resetBody: 'Vous avez demandé à réinitialiser votre mot de passe. Ce lien est valable une heure et ne fonctionne qu’une seule fois. Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail : votre mot de passe reste inchangé.',
    resetCta: 'Choisir un nouveau mot de passe',
    newsletterSubject: 'Bienvenue dans la lettre Maison Sable',
    newsletterTitle: 'Merci de votre inscription.',
    newsletterBody: 'Vous recevrez une lettre par mois : nouvelles séries, coulisses de l’atelier et conseils d’entretien. Pas plus.',
  },
  en: {
    couponTitle: 'Your welcome gift',
    couponOff: '{percent}% off your order',
    couponUntil: 'Valid until {date} inclusive',
    couponOnce: 'Single use, reserved for {email}',
    couponMin: 'From {amount}',
    couponHow: 'Enter this code in the “Promo code” field of your cart or checkout page.',
    couponCta: 'Shop now',
    footer: 'Maison Sable — handcrafted full-grain leather goods.',
    subtotal: 'Subtotal', discount: 'Discount', shipping: 'Shipping', free: 'Free', total: 'Total',
    welcomeSubject: 'Welcome to Maison Sable',
    welcomeTitle: 'Welcome, {name}.',
    welcomeBody: 'Your account is ready. Track your orders, save your addresses and keep your favourite pieces in your wishlist.',
    welcomeCta: 'Explore the collection',
    orderSubject: 'Order {number} confirmed',
    orderTitle: 'Thank you for your order.',
    orderBodyCard: 'Your payment has been accepted. We are preparing your parcel and will email you as soon as it ships.',
    orderBodyCod: 'Your order is confirmed. You will pay <strong>{total}</strong> to the courier, in cash or by card. We will call you before delivery.',
    orderNumber: 'Order no. {number}',
    orderCta: 'Track my order',
    shippedSubject: 'Your order {number} is on its way',
    shippedTitle: 'Your parcel has shipped.',
    shippedBody: 'Your order {number} has just been handed to {carrier}.',
    shippedTracking: 'Tracking number: <strong>{tracking}</strong>',
    shippedCta: 'Track the parcel',
    deliveredSubject: 'Order {number} delivered',
    deliveredTitle: 'Your order has arrived.',
    deliveredBody: 'We hope you love your piece. If you have a moment, your review means a lot to our workshop.',
    deliveredCta: 'Write a review',
    cancelledSubject: 'Order {number} cancelled',
    cancelledTitle: 'Your order has been cancelled.',
    cancelledBody: 'Order {number} has been cancelled. If you were charged, you will be refunded within 5 to 10 days. Any question? Just reply to this email.',
    resetSubject: 'Reset your password',
    resetTitle: 'New password',
    resetBody: 'You asked to reset your password. This link is valid for one hour and works only once. If you did not make this request, ignore this email: your password stays the same.',
    resetCta: 'Choose a new password',
    newsletterSubject: 'Welcome to the Maison Sable letter',
    newsletterTitle: 'Thank you for subscribing.',
    newsletterBody: 'You will receive one letter a month: new series, behind the scenes at the workshop and care tips. Nothing more.',
  },
  ar: {
    couponTitle: 'هديتك الترحيبية',
    couponOff: 'خصم {percent}٪ على طلبك',
    couponUntil: 'صالح حتى {date}',
    couponOnce: 'للاستعمال مرة واحدة، مخصص لـ {email}',
    couponMin: 'ابتداءً من {amount}',
    couponHow: 'أدخل هذا الرمز في خانة «رمز الخصم» في السلة أو في صفحة الطلب.',
    couponCta: 'تسوّق الآن',
    footer: 'ميزون سابل — مصنوعات جلدية حرفية من الجلد الطبيعي الكامل.',
    subtotal: 'المجموع الفرعي', discount: 'الخصم', shipping: 'التوصيل', free: 'مجاني', total: 'المجموع',
    welcomeSubject: 'مرحبًا بك في ميزون سابل',
    welcomeTitle: 'مرحبًا {name}.',
    welcomeBody: 'حسابك جاهز. يمكنك متابعة طلباتك وحفظ عناوينك والاحتفاظ بقطعك المفضلة.',
    welcomeCta: 'اكتشف المجموعة',
    orderSubject: 'تم تأكيد الطلب {number}',
    orderTitle: 'شكرًا على طلبك.',
    orderBodyCard: 'تم قبول الدفع. نحن نجهّز طردك وسنراسلك فور شحنه.',
    orderBodyCod: 'تم تسجيل طلبك. ستدفع <strong>{total}</strong> لعامل التوصيل نقدًا أو بالبطاقة. سنتصل بك قبل التوصيل.',
    orderNumber: 'الطلب رقم {number}',
    orderCta: 'متابعة طلبي',
    shippedSubject: 'طلبك {number} في الطريق',
    shippedTitle: 'تم شحن طردك.',
    shippedBody: 'سُلّم طلبك {number} للتو إلى {carrier}.',
    shippedTracking: 'رقم التتبع: <strong>{tracking}</strong>',
    shippedCta: 'تتبع الطرد',
    deliveredSubject: 'تم توصيل الطلب {number}',
    deliveredTitle: 'وصل طلبك.',
    deliveredBody: 'نأمل أن تعجبك قطعتك. إن كان لديك وقت، فرأيك يهمّ ورشتنا كثيرًا.',
    deliveredCta: 'أضف رأيك',
    cancelledSubject: 'تم إلغاء الطلب {number}',
    cancelledTitle: 'تم إلغاء طلبك.',
    cancelledBody: 'تم إلغاء الطلب {number}. إذا تم خصم أي مبلغ، فسيُعاد إليك خلال 5 إلى 10 أيام. لأي سؤال، يكفي الرد على هذا البريد.',
    resetSubject: 'إعادة تعيين كلمة المرور',
    resetTitle: 'كلمة مرور جديدة',
    resetBody: 'طلبت إعادة تعيين كلمة المرور. هذا الرابط صالح لمدة ساعة ويعمل مرة واحدة فقط. إن لم تكن صاحب الطلب فتجاهل هذا البريد: كلمة مرورك لن تتغير.',
    resetCta: 'اختيار كلمة مرور جديدة',
    newsletterSubject: 'مرحبًا بك في رسالة ميزون سابل',
    newsletterTitle: 'شكرًا لاشتراكك.',
    newsletterBody: 'ستصلك رسالة واحدة في الشهر: مجموعات جديدة، كواليس الورشة ونصائح العناية. لا أكثر.',
  },
} satisfies Record<Locale, Record<string, string>>;

const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');
const loc = (l?: string | null): Locale => (l && isLocale(l) ? l : 'fr');
const strip = (html: string) => html.replace(/<[^>]+>/g, '');

export type EmailCoupon = { code: string; percent: number; minSubtotal: number; expiresAt: Date | string; email?: string | null };

/** Encadré du code promo : code en grand, remise, date d'expiration et conditions. */
function couponBlock(l: Locale, c: EmailCoupon) {
  const L = T[l];
  const date = new Intl.DateTimeFormat(l === 'ar' ? 'ar' : l, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(c.expiresAt));
  const lines = [
    fill(L.couponUntil, { date }),
    c.email ? fill(L.couponOnce, { email: esc(c.email) }) : null,
    c.minSubtotal > 0 ? fill(L.couponMin, { amount: formatPrice(c.minSubtotal, l) }) : null,
  ].filter(Boolean);
  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;border:2px dashed #9A5B34;border-radius:12px;background:#EFE6DA">
<tr><td style="padding:22px;text-align:center">
<p style="margin:0;font-size:12px;${l === 'ar' ? '' : 'letter-spacing:2px;text-transform:uppercase;'}color:#53533A">${esc(L.couponTitle)}</p>
<p style="margin:10px 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#2B1D16">${esc(fill(L.couponOff, { percent: String(c.percent) }))}</p>
<p dir="ltr" style="margin:12px auto;display:inline-block;padding:10px 18px;background:#FAF7F2;border-radius:8px;font-family:'Courier New',monospace;font-size:24px;font-weight:bold;letter-spacing:3px;color:#7E4724">${esc(c.code)}</p>
<p style="margin:6px 0 0;font-size:13px;color:#2B1D16">${lines.join('<br>')}</p>
</td></tr></table>
<p style="font-size:13px;color:#53533A">${esc(L.couponHow)}</p>`;
  const text = `${L.couponTitle} : ${fill(L.couponOff, { percent: String(c.percent) })}\nCODE : ${c.code}\n${lines.map((x) => strip(String(x))).join('\n')}\n${L.couponHow}`;
  return { html, text };
}

/* ───────────────────────── E-mails ───────────────────────── */

export function sendWelcomeEmail(to: string, name: string, locale?: string | null, coupon?: EmailCoupon | null) {
  const l = loc(locale);
  const L = T[l];
  const title = fill(L.welcomeTitle, { name });
  const block = coupon ? couponBlock(l, coupon) : null;
  return sendEmail({
    to,
    subject: L.welcomeSubject,
    html: layout(l, title, `<p>${L.welcomeBody}</p>${block?.html ?? ''}`, { label: block ? L.couponCta : L.welcomeCta, href: `${SITE}/${l}/collection` }),
    text: `${title}\n\n${L.welcomeBody}\n\n${block ? `${block.text}\n\n` : ''}${SITE}/${l}/collection`,
  });
}

type OrderLike = {
  email?: string | null;
  number: string;
  locale?: string | null;
  paymentMethod?: string | null;
  items: Item[];
  subtotal: number;
  discount?: number | null;
  shipping?: number | null;
  total: number;
  user?: unknown;
};

export function sendOrderConfirmationEmail(order: OrderLike) {
  if (!order.email) return Promise.resolve(false);
  const l = loc(order.locale);
  const L = T[l];
  const cod = order.paymentMethod === 'livraison';
  const intro = cod ? fill(L.orderBodyCod, { total: formatPrice(order.total, l) }) : L.orderBodyCard;
  const html = `<p>${intro}</p><p style="margin:20px 0 0;color:#53533A">${esc(fill(L.orderNumber, { number: order.number }))}</p>${itemsTable(l, order.items, order)}`;
  return sendEmail({
    to: order.email,
    subject: fill(L.orderSubject, { number: order.number }),
    html: layout(l, L.orderTitle, html, order.user ? { label: L.orderCta, href: `${SITE}/${l}/compte` } : undefined),
    text: `${L.orderTitle}\n\n${strip(intro)}\n\n${fill(L.orderNumber, { number: order.number })}\n${itemsText(l, order.items, order.total)}`,
  });
}

export function sendOrderShippedEmail(order: OrderLike, carrier: string, tracking?: string | null, trackingUrl?: string | null) {
  if (!order.email) return Promise.resolve(false);
  const l = loc(order.locale);
  const L = T[l];
  const body = `<p>${esc(fill(L.shippedBody, { number: order.number, carrier }))}</p>${tracking ? `<p>${fill(L.shippedTracking, { tracking: esc(tracking) })}</p>` : ''}`;
  return sendEmail({
    to: order.email,
    subject: fill(L.shippedSubject, { number: order.number }),
    html: layout(l, L.shippedTitle, body, trackingUrl ? { label: L.shippedCta, href: trackingUrl } : order.user ? { label: L.orderCta, href: `${SITE}/${l}/compte` } : undefined),
    text: `${L.shippedTitle}\n\n${strip(body)}${trackingUrl ? `\n\n${trackingUrl}` : ''}`,
  });
}

export function sendOrderDeliveredEmail(order: OrderLike & { items: (Item & { slug?: string })[] }) {
  if (!order.email) return Promise.resolve(false);
  const l = loc(order.locale);
  const L = T[l];
  const slug = order.items[0]?.slug;
  return sendEmail({
    to: order.email,
    subject: fill(L.deliveredSubject, { number: order.number }),
    html: layout(l, L.deliveredTitle, `<p>${L.deliveredBody}</p>`, slug ? { label: L.deliveredCta, href: `${SITE}/${l}/produit/${slug}#avis` } : undefined),
    text: `${L.deliveredTitle}\n\n${L.deliveredBody}${slug ? `\n\n${SITE}/${l}/produit/${slug}#avis` : ''}`,
  });
}

export function sendOrderCancelledEmail(order: OrderLike) {
  if (!order.email) return Promise.resolve(false);
  const l = loc(order.locale);
  const L = T[l];
  const body = fill(L.cancelledBody, { number: order.number });
  return sendEmail({
    to: order.email,
    subject: fill(L.cancelledSubject, { number: order.number }),
    html: layout(l, L.cancelledTitle, `<p>${esc(body)}</p>`),
    text: `${L.cancelledTitle}\n\n${body}`,
  });
}

export function sendPasswordResetEmail(to: string, link: string, locale?: string | null) {
  const l = loc(locale);
  const L = T[l];
  return sendEmail({
    to,
    subject: L.resetSubject,
    html: layout(l, L.resetTitle, `<p>${L.resetBody}</p>`, { label: L.resetCta, href: link }),
    text: `${L.resetTitle}\n\n${L.resetBody}\n\n${link}`,
  });
}

export function sendNewsletterWelcomeEmail(to: string, locale?: string | null, coupon?: EmailCoupon | null) {
  const l = loc(locale);
  const L = T[l];
  const block = coupon ? couponBlock(l, coupon) : null;
  return sendEmail({
    to,
    subject: L.newsletterSubject,
    html: layout(l, L.newsletterTitle, `<p>${L.newsletterBody}</p>${block?.html ?? ''}`, { label: block ? L.couponCta : L.welcomeCta, href: `${SITE}/${l}/collection` }),
    text: `${L.newsletterTitle}\n\n${L.newsletterBody}${block ? `\n\n${block.text}` : ''}`,
  });
}

export { SITE as EMAIL_SITE_URL };
