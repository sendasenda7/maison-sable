'use client';

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const INK = '#2B1D16';
const MUTED = '#53533A';
const GRID = '#DCCFBF';
const SERIES = '#9A5B34';

const euro = (v: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v);
const shortDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

function TooltipBox({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-lg border border-ligne bg-creme px-3 py-2 text-sm shadow-doux">
      <p className="text-olive-dark">{title}</p>
      <p className="font-medium tabular-nums text-expresso">{value}</p>
    </div>
  );
}

/** Chiffre d'affaires quotidien sur 30 jours (une seule série : pas de légende). */
export function RevenueChart({ data }: { data: { date: string; revenue: number }[] }) {
  return (
    <figure>
      <div className="h-72" role="img" aria-label="Chiffre d’affaires par jour sur les 30 derniers jours">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="ca" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={SERIES} stopOpacity={0.22} />
                <stop offset="100%" stopColor={SERIES} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="0" />
            <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fill: MUTED, fontSize: 12 }} axisLine={{ stroke: GRID }} tickLine={false} minTickGap={24} />
            <YAxis tickFormatter={euro} tick={{ fill: MUTED, fontSize: 12 }} axisLine={false} tickLine={false} width={72} />
            <Tooltip
              cursor={{ stroke: INK, strokeWidth: 1, strokeDasharray: '3 3' }}
              content={({ active, payload, label }) =>
                active && payload?.length ? <TooltipBox title={shortDate(String(label))} value={euro(Number(payload[0].value))} /> : null
              }
            />
            <Area type="monotone" dataKey="revenue" stroke={SERIES} strokeWidth={2} fill="url(#ca)" activeDot={{ r: 5, stroke: '#FAF7F2', strokeWidth: 2, fill: SERIES }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

/** Nombre de commandes par statut (magnitude : une seule teinte). */
export function StatusChart({ data }: { data: { label: string; count: number }[] }) {
  return (
    <div className="h-72" role="img" aria-label="Nombre de commandes par statut">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} barCategoryGap={10}>
          <CartesianGrid horizontal={false} stroke={GRID} />
          <XAxis type="number" allowDecimals={false} tick={{ fill: MUTED, fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="label" tick={{ fill: INK, fontSize: 12 }} axisLine={false} tickLine={false} width={120} />
          <Tooltip cursor={{ fill: 'rgba(220,207,191,0.4)' }} content={({ active, payload }) => (active && payload?.length ? <TooltipBox title={String(payload[0].payload.label)} value={`${payload[0].value} commande(s)`} /> : null)} />
          <Bar dataKey="count" fill={SERIES} radius={[0, 4, 4, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
