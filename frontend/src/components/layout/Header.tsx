import { Menu, Bell, Sun, Moon, ChevronRight } from "lucide-react";

interface Props { page: string; theme: "light" | "dark"; onTheme: () => void; onMenu: () => void }

// Üst çubuk: hamburger (mobil), breadcrumb, tema düğmesi, bildirim ve profil alanı.
// Bildirim ve profil menüsü bu fazda sadece görsel iskelettir (işlevsel değil).
export function Header({ page, theme, onTheme, onMenu }: Props) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-surface px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button className="lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-muted">
          <span>Workspace</span><ChevronRight className="h-4 w-4" /><span className="font-medium text-ink">{page}</span>
        </nav>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={onTheme} className="rounded-lg p-2 hover:bg-bg" aria-label="Toggle theme">{theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
        <button className="relative rounded-lg p-2 hover:bg-bg" aria-label="Notifications"><Bell className="h-5 w-5" /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand" /></button>
        <div className="ml-2 flex items-center gap-2 rounded-lg border border-line px-2 py-1">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">AD</div>
          <span className="hidden text-sm sm:block">A. Demir</span>
        </div>
      </div>
    </header>
  );
}
