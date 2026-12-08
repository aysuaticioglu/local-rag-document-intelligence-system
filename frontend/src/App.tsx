import { useState } from "react";
import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { Dashboard } from "./features/dashboard/Dashboard";
import { Card } from "./components/ui/Card";
import { useTheme } from "./hooks/useTheme";
import { Assistant } from "./features/assistant/Assistant";
import { Documents } from "./features/documents/Documents";

// Uygulama kabuğu: Sidebar + Header + içerik alanı.
// Bu fazda router yok; aktif sayfa basit bir state ile tutuluyor.
// Sayfalar çoğalınca React Router'a geçilecek (mimari karar: erken karmaşıklıktan kaçınmak).
export default function App() {
  const { theme, toggle } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [page, setPage] = useState("Dashboard");
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} active={page} onSelect={setPage} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header page={page} theme={theme} onTheme={toggle} onMenu={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {page === "Dashboard" && <Dashboard />}

          {page === "AI Assistant" && <Assistant />}
          {page === "Documents" && <Documents />}

          {!["Dashboard", "AI Assistant", "Documents"].includes(page) && (
            <Card>
              <h1 className="text-xl font-semibold">{page}</h1>
              <p className="mt-2 text-sm text-muted">
                This module is under development.
              </p>
            </Card>
          )}
          
        </main>
      </div>
    </div>
  );
}
