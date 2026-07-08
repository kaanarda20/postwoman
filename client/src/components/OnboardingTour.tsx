import { useState } from 'react';
import { X, ChevronRight } from 'lucide-react';

const STEPS = [
  {
    target: 'sidebar',
    title: 'Hoş geldin! 👋',
    content:
      'Postwoman, API öğrenmek için tasarlanmış bir araç. Postman gibi istek atar, ama aynı zamanda seni öğretir.',
  },
  {
    target: 'learning',
    title: 'Öğrenme Merkezi',
    content:
      'Tutorial, alıştırma, sözlük ve örnek API\'ler burada. Kodlamaya yeni başlıyorsan buradan başla!',
  },
  {
    target: 'new-request',
    title: 'Yeni İstek',
    content: 'Her API isteği bir sekmede açılır. Cmd+T ile yeni sekme, Cmd+W ile kapat.',
  },
  {
    target: 'url-bar',
    title: 'URL Bar',
    content:
      'API adresini buraya yaz. {{baseUrl}} gibi environment variable\'lar da kullanabilirsin.',
  },
  {
    target: 'send',
    title: 'Send',
    content:
      'İsteği gönder! Cmd+Enter kısayolu. Yanıt alt panelde görünür.',
  },
  {
    target: 'response',
    title: 'Yanıt Paneli',
    content:
      'Status code, süre, body ve headers burada. Hata alırsan "Açıklama" sekmesi Junior/Senior rehber sunar.',
  },
  {
    target: 'error-guide',
    title: 'Hata Rehberi',
    content:
      'CORS, 404, 401 gibi tüm hataların detaylı açıklaması. Junior = basit, Senior = teknik.',
  },
];

interface OnboardingTourProps {
  onComplete: () => void;
  onOpenLearningHub: () => void;
}

export function OnboardingTour({ onComplete, onOpenLearningHub }: OnboardingTourProps) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  const next = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  const skip = () => onComplete();

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-6 pointer-events-none">
      <div className="pointer-events-auto w-full max-w-md bg-surface border border-orange-500/30 rounded-2xl shadow-2xl p-5 animate-in">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-[10px] text-orange-400 font-medium">
              Tur {step + 1}/{STEPS.length}
            </p>
            <h3 className="font-bold text-primary text-lg">{current.title}</h3>
          </div>
          <button
            type="button"
            onClick={skip}
            className="text-muted hover:text-primary cursor-pointer p-1"
          >
            <X size={16} />
          </button>
        </div>

        <p className="text-sm text-muted leading-relaxed mb-4">{current.content}</p>

        <div className="flex gap-1 mb-4">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-orange-500' : 'bg-border'}`}
            />
          ))}
        </div>

        <div className="flex justify-between">
          <button type="button" onClick={skip} className="text-xs text-muted hover:text-primary cursor-pointer">
            Atla
          </button>
          <div className="flex gap-2">
            {step === 1 && (
              <button
                type="button"
                onClick={() => {
                  onOpenLearningHub();
                  onComplete();
                }}
                className="btn-secondary text-xs"
              >
                Öğrenme Merkezi'ni aç
              </button>
            )}
            <button type="button" onClick={next} className="btn-primary text-xs flex items-center gap-1">
              {step === STEPS.length - 1 ? 'Başla!' : 'İleri'}
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
