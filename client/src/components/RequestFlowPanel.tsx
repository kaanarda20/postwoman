const STEPS = [
  {
    num: 1,
    title: 'Send butonuna basarsın',
    desc: 'Postwoman arayüzünde isteği hazırlarsın ve gönderirsin.',
    color: 'bg-orange-500',
  },
  {
    num: 2,
    title: 'Browser → Proxy',
    desc: 'İstek önce localhost:5173\'ten localhost:3001 proxy sunucusuna gider. CORS sorunu olmaz.',
    color: 'bg-blue-500',
  },
  {
    num: 3,
    title: 'Proxy → Hedef API',
    desc: 'Express sunucusu isteği alır, header/body ekler ve hedef URL\'ye (api.example.com) iletir.',
    color: 'bg-purple-500',
  },
  {
    num: 4,
    title: 'API işler',
    desc: 'Hedef sunucu isteği alır, veritabanına bakar, iş mantığını çalıştırır.',
    color: 'bg-emerald-500',
  },
  {
    num: 5,
    title: 'API → Proxy → Browser',
    desc: 'Yanıt (status, headers, body) aynı yoldan geri döner ve ekranda görünür.',
    color: 'bg-amber-500',
  },
];

export function RequestFlowPanel() {
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">
        Send'e bastığında arka planda neler oluyor? Her adımı anla.
      </p>

      <div className="relative pl-6 space-y-0">
        {STEPS.map((step, i) => (
          <div key={step.num} className="relative pb-6 last:pb-0">
            {i < STEPS.length - 1 && (
              <div className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-border" />
            )}
            <div className="flex gap-3">
              <div
                className={`w-6 h-6 rounded-full ${step.color} text-white text-xs font-bold flex items-center justify-center shrink-0 relative z-10`}
              >
                {step.num}
              </div>
              <div>
                <p className="font-medium text-sm text-primary">{step.title}</p>
                <p className="text-xs text-muted mt-0.5 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-surface-hover border border-border rounded-xl p-4 font-mono text-[10px] text-muted leading-relaxed">
        <pre>{`┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Postwoman  │────▶│    Proxy    │────▶│  Hedef API  │
│  (Browser)  │◀────│  :3001      │◀────│  example.com│
│  :5173      │     │  (Express)  │     │             │
└─────────────┘     └─────────────┘     └─────────────┘
     Sen              Aracı              Veri kaynağı`}</pre>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="border border-border rounded-lg p-2">
          <p className="text-xs font-semibold text-orange-400">Request</p>
          <p className="text-[10px] text-muted mt-1">Method + URL + Headers + Body</p>
        </div>
        <div className="border border-border rounded-lg p-2">
          <p className="text-xs font-semibold text-emerald-400">Response</p>
          <p className="text-[10px] text-muted mt-1">Status + Headers + Body</p>
        </div>
        <div className="border border-border rounded-lg p-2">
          <p className="text-xs font-semibold text-blue-400">Süre</p>
          <p className="text-[10px] text-muted mt-1">Round-trip ms cinsinden</p>
        </div>
      </div>
    </div>
  );
}
