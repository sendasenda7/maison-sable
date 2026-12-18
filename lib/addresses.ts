import 'server-only';

type RawAddress = {
  _id?: unknown;
  label?: string | null;
  fullName: string;
  line1: string;
  line2?: string | null;
  postalCode: string;
  city: string;
  country: string;
  phone?: string | null;
  isDefault?: boolean | null;
};

export function serializeAddresses(list: RawAddress[]) {
  return list.map((a) => ({
    id: String(a._id),
    label: a.label ?? '',
    fullName: a.fullName,
    line1: a.line1,
    line2: a.line2 ?? '',
    postalCode: a.postalCode,
    city: a.city,
    country: a.country,
    phone: a.phone ?? '',
    isDefault: !!a.isDefault,
  }));
}
