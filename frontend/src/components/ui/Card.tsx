import { ReactNode } from "react";

// Tüm panellerde kullanılan yuvarlak köşeli, ince kenarlıklı kart.
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-line bg-surface p-5 ${className}`}>{children}</div>;
}

// Mock veriyi gerçek metrikten ayırmak için küçük rozet (spesifikasyon gereği).
export function MockBadge() {
  return <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted">Mock data</span>;
}
