import type { Dictionary } from '@/lib/i18n/dictionaries/fr';
import type { Locale } from '@/lib/i18n/config';
import { formatDate, t } from '@/lib/i18n/format';
import { CARRIERS, trackingUrl, type Carrier, type OrderStatus } from '@/lib/catalog';

type Props = {
  locale: Locale;
  dict: Dictionary;
  status: OrderStatus;
  paymentMethod?: string | null;
  carrier?: string | null;
  trackingNumber?: string | null;
  shippedAt?: Date | null;
  deliveredAt?: Date | null;
};

/** Frise de suivi d'une commande : étapes franchies, transporteur et lien de suivi. */
export function OrderTimeline({ locale, dict, status, paymentMethod, carrier, trackingNumber, shippedAt, deliveredAt }: Props) {
  if (status === 'annulee' || status === 'en_attente') return null;
  const steps: OrderStatus[] = [paymentMethod === 'livraison' ? 'confirmee' : 'payee', 'preparee', 'expediee', 'livree'];
  const current = steps.indexOf(status);
  const link = trackingUrl(carrier, trackingNumber);

  return (
    <div className="mt-5">
      <p className="sr-only">{dict.order.trackTitle}</p>
      <ol className="grid grid-cols-4 gap-2" aria-label={dict.order.trackTitle}>
        {steps.map((s, i) => {
          const done = i <= current;
          return (
            <li key={s} className="text-center" aria-current={i === current ? 'step' : undefined}>
              <div className={`h-1.5 rounded-full ${done ? 'bg-cognac' : 'bg-ligne'}`} />
              <p className={`mt-2 text-[11px] leading-tight md:text-xs ${done ? 'text-expresso' : 'text-olive-dark'}`}>
                {s === 'confirmee' ? dict.checkout.cod : dict.status[s]}
              </p>
            </li>
          );
        })}
      </ol>
      {carrier && (status === 'expediee' || status === 'livree') && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-sable/60 px-4 py-3 text-sm">
          <p>
            <span className="text-olive-dark">{dict.order.carrier} :</span> {CARRIERS[carrier as Carrier]?.name ?? carrier}
            {trackingNumber && (
              <>
                {' · '}
                <span className="text-olive-dark">{dict.order.tracking} :</span>{' '}
                <span dir="ltr" className="font-medium">
                  {trackingNumber}
                </span>
              </>
            )}
            <br />
            <span className="text-xs text-olive-dark">
              {status === 'livree' && deliveredAt
                ? t(dict.order.deliveredOn, { date: formatDate(deliveredAt, locale) })
                : shippedAt
                  ? t(dict.order.shippedOn, { date: formatDate(shippedAt, locale) })
                  : null}
            </span>
          </p>
          {link && status === 'expediee' && (
            <a href={link} target="_blank" rel="noopener noreferrer" className="btn-contour min-h-[40px] px-4 py-2 text-xs">
              {dict.order.trackCta}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
