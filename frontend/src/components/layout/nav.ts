import { LayoutDashboard, Bot, Library, FileText, Network, FlaskConical, Activity, Users, Settings, LucideIcon } from "lucide-react";

// Sidebar menüsünün tek kaynağı. Yeni sayfa eklemek için buraya bir satır eklemek yeterli.
export const navGroups: { title: string; items: { label: string; icon: LucideIcon }[] }[] = [
  { title: "Workspace", items: [{ label: "Dashboard", icon: LayoutDashboard }, { label: "AI Assistant", icon: Bot }, { label: "Knowledge Base", icon: Library }, { label: "Documents", icon: FileText }] },
  { title: "AI Management", items: [{ label: "Model Gateway", icon: Network }, { label: "AI Evaluation", icon: FlaskConical }, { label: "Observability", icon: Activity }] },
  { title: "System", items: [{ label: "Users & Teams", icon: Users }, { label: "Settings", icon: Settings }] },
];
