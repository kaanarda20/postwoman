import { Lightbulb, X } from 'lucide-react';

interface BeginnerBannerProps {
  visible: boolean;
  onDismiss: () => void;
  tip: string;
}

const TIPS = [
  'İpucu: Öğrenme Merkezi\'nden "İlk API İsteğin" tutorialını başlat!',
  'İpucu: GET = oku, POST = oluştur, PUT = güncelle, DELETE = sil',
  'İpucu: Hata aldığında Response panelinde "Açıklama" sekmesine bak',
  'İpucu: JSONPlaceholder ücretsiz test API — örnek isteklerden yükle',
  'İpucu: Cmd+K ile geçmiş isteklerde ara',
  'İpucu: 200 = başarı, 404 = bulunamadı, 401 = giriş gerekli',
  'İpucu: Environment ile {{baseUrl}} kullan — dev/prod geçişi kolay',
  'İpucu: Alıştırmaları tamamla — 6 pratik egzersiz seni bekliyor',
];

export function getRandomTip(): string {
  return TIPS[Math.floor(Math.random() * TIPS.length)];
}

export function BeginnerBanner({ visible, onDismiss, tip }: BeginnerBannerProps) {
  if (!visible) return null;

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-emerald-500/10 border-b border-emerald-500/20 shrink-0">
      <Lightbulb size={14} className="text-emerald-400 shrink-0" />
      <p className="text-xs text-emerald-400 flex-1">{tip}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="text-muted hover:text-primary cursor-pointer p-0.5"
      >
        <X size={14} />
      </button>
    </div>
  );
}
