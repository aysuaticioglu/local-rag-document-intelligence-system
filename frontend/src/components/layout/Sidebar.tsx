
import { Layers3, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { navGroups } from "./nav";

interface Props {
  collapsed: boolean;
  onToggle: () => void;
  active: string;
  onSelect: (l: string) => void;
  mobileOpen: boolean;
  onClose: () => void;
}

export function Sidebar({
  collapsed,
  onToggle,
  active,
  onSelect,
  mobileOpen,
  onClose,
}: Props) {
  return (
    <>
      {/* Mobil arka plan */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-line bg-navy text-slate-200 transition-all lg:static ${
          collapsed ? "lg:w-16" : "lg:w-64"
        } w-64 ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 shrink-0 items-center justify-center px-4">
          <Layers3
            className="h-8 w-8 shrink-0 text-indigo-400"
            strokeWidth={2.2}
          />
        </div>

        {/* Menü */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-2 py-2">
          {navGroups.map((g) => (
            <div key={g.title}>
              {!collapsed && (
                <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  {g.title}
                </p>
              )}

              {g.items.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  title={label}
                  onClick={() => {
                    onSelect(label);
                    onClose();
                  }}
                  aria-current={
                    active === label ? "page" : undefined
                  }
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    active === label
                      ? "bg-blue-600/20 text-white"
                      : "hover:bg-white/5"
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {!collapsed && label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* Masaüstü daraltma */}
        <button
          onClick={onToggle}
          className="hidden items-center gap-3 border-t border-white/10 px-5 py-3 text-sm hover:bg-white/5 lg:flex"
          aria-label="Toggle sidebar"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-5 w-5" />
          ) : (
            <>
              <PanelLeftClose className="h-5 w-5" />
              Collapse
            </>
          )}
        </button>
      </aside>
    </>
  );
}
