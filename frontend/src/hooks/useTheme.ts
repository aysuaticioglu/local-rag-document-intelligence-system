import { useEffect, useState } from "react";

type Theme = "light" | "dark";

// Başlangıç teması: önce kullanıcının kayıtlı tercihi, yoksa işletim sistemi tercihi.
// localStorage bazı ortamlarda (gizli mod vb.) hata verebileceği için try/catch içinde.
const initial = (): Theme => {
  try {
    const s = localStorage.getItem("theme");
    if (s === "light" || s === "dark") return s;
  } catch { /* erişilemiyorsa sistem tercihine düş */ }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

// Tema durumunu yönetir ve <html> üzerindeki "dark" sınıfını senkron tutar.
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initial);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try { localStorage.setItem("theme", theme); } catch { /* kaydedilemese de çalışır */ }
  }, [theme]);
  return { theme, toggle: () => setTheme(t => (t === "dark" ? "light" : "dark")) };
}
