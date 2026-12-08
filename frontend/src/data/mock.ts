// !!! BU DOSYADAKİ TÜM VERİLER MOCK'TUR — hiçbir gerçek sistemden gelmez. !!!
// İleride bu dosya, backend'den veri çeken bir servis katmanıyla değiştirilecek.
export const stats = [
  { label: "Total Documents", value: "1,248", delta: "+4.2%", icon: "FileText" },
  { label: "AI Requests (30d)", value: "86,420", delta: "+12.8%", icon: "MessageSquare" },
  { label: "Active Models", value: "6", delta: "0", icon: "Cpu" },
  { label: "Avg Latency", value: "1.34 s", delta: "-5.1%", icon: "Timer" },
  { label: "Token Usage", value: "42.7M", delta: "+9.3%", icon: "Layers" },
  { label: "Est. Cost", value: "$318.40", delta: "+6.0%", icon: "DollarSign" },
] as const;

export const health = [
  { name: "API", status: "Operational" }, { name: "Vector DB", status: "Operational" },
  { name: "Model Gateway", status: "Degraded" }, { name: "Ingestion Worker", status: "Operational" },
];

export const activity = [
  { who: "A. Demir", what: "uploaded Q3-financial-report.pdf", when: "2 min ago" },
  { who: "System", what: "finished indexing HR-policies.docx", when: "14 min ago" },
  { who: "M. Kaya", what: "created knowledge base “Legal”", when: "1 h ago" },
  { who: "S. Yılmaz", what: "ran evaluation on dataset v2", when: "3 h ago" },
  { who: "System", what: "model gateway latency warning", when: "5 h ago" },
];

// Grafik yer tutucuları için örnek seri.
export const requestsSeries = [32, 40, 38, 55, 61, 58, 72, 80, 76, 91, 88, 102];
