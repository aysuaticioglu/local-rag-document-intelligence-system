import * as Icons from "lucide-react";
import { Card, MockBadge } from "../../components/ui/Card";
import { stats, health, activity, requestsSeries } from "../../data/mock";

// Basit SVG çizgi grafiği yer tutucusu. Gerçek grafik kütüphanesi (ör. Recharts)
// Observability fazında eklenecek; şimdi bağımlılık eklememek için saf SVG.
function ChartPlaceholder({ title, data }: { title: string; data: number[] }) {
  const max = Math.max(...data);
  // Değerleri 300x100 koordinat alanına ölçekler (y ekseni ters olduğu için 100 - ...)
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 300},${100 - (v / max) * 90}`).join(" ");
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between"><h3 className="font-medium">{title}</h3><MockBadge /></div>
      <svg viewBox="0 0 300 100" className="h-40 w-full text-brand" preserveAspectRatio="none" role="img" aria-label={`${title} placeholder chart`}>
        <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="mt-2 text-xs text-muted">Placeholder — real analytics arrive with the Observability phase.</p>
    </Card>
  );
}

export function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3"><h1 className="text-2xl font-semibold">Dashboard</h1><MockBadge /></div>
      {/* Metrik kartları: mobilde 1, sm'de 2, xl'de 3 sütun */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(s => {
          // İkon adı mock veride metin olarak tutulur; burada bileşene çevrilir
          const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[s.icon];
          return (
            <Card key={s.label}>
              <div className="flex items-center justify-between text-muted"><span className="text-sm">{s.label}</span><Icon className="h-5 w-5" /></div>
              <p className="mt-2 text-2xl font-semibold">{s.value}</p>
              <p className="text-xs text-muted">{s.delta} vs. last period</p>
            </Card>
          );
        })}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Sol 2/3: grafikler */}
        <div className="space-y-4 lg:col-span-2">
          <ChartPlaceholder title="AI Requests" data={requestsSeries} />
          <ChartPlaceholder title="Token Consumption" data={[...requestsSeries].reverse().map((v, i) => v + i * 3)} />
        </div>
        {/* Sağ 1/3: sistem sağlığı + son aktiviteler */}
        <div className="space-y-4">
          <Card>
            <h3 className="mb-3 font-medium">System Health</h3>
            <ul className="space-y-2 text-sm">
              {health.map(h => (
                <li key={h.name} className="flex items-center justify-between">
                  <span>{h.name}</span>
                  <span className={`flex items-center gap-2 ${h.status === "Operational" ? "text-emerald-500" : "text-amber-500"}`}><span className="h-2 w-2 rounded-full bg-current" />{h.status}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h3 className="mb-3 font-medium">Recent Activity</h3>
            <ul className="space-y-3 text-sm">
              {activity.map((a, i) => (<li key={i}><span className="font-medium">{a.who}</span> {a.what}<p className="text-xs text-muted">{a.when}</p></li>))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
