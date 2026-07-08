import { useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, Play } from 'lucide-react';
import { TUTORIALS, createRequestFromTutorial } from '../lib/tutorials';
import type { ApiRequest } from '../types';

interface TutorialRunnerProps {
  onLoadRequest: (request: Partial<ApiRequest>) => void;
  onSendRequest: () => void;
  completedTutorials: string[];
  onComplete: (id: string) => void;
  onClose: () => void;
  initialTutorialId?: string;
}

export function TutorialRunner({
  onLoadRequest,
  onSendRequest,
  completedTutorials,
  onComplete,
  onClose,
  initialTutorialId,
}: TutorialRunnerProps) {
  const [selectedId, setSelectedId] = useState(initialTutorialId || TUTORIALS[0].id);
  const [stepIndex, setStepIndex] = useState(0);

  const tutorial = TUTORIALS.find((t) => t.id === selectedId)!;
  const step = tutorial.steps[stepIndex];
  const isComplete = completedTutorials.includes(tutorial.id);

  const applyStep = () => {
    const patch = createRequestFromTutorial(step);
    if (patch) onLoadRequest(patch);
    if (step.action === 'send') {
      onClose();
      setTimeout(() => onSendRequest(), 300);
    }
  };

  const next = () => {
    if (stepIndex < tutorial.steps.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      onComplete(tutorial.id);
    }
  };

  const prev = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
  };

  return (
    <div className="flex gap-4 h-[380px]">
      <div className="w-44 shrink-0 border border-border rounded-lg overflow-auto">
        {TUTORIALS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setSelectedId(t.id);
              setStepIndex(0);
            }}
            className={`w-full text-left px-3 py-2 text-xs border-b border-border/50 cursor-pointer ${
              selectedId === t.id ? 'bg-orange-500/10 text-orange-400' : 'text-muted hover:text-primary'
            }`}
          >
            <div className="flex items-center gap-1">
              {completedTutorials.includes(t.id) && (
                <CheckCircle2 size={10} className="text-emerald-400 shrink-0" />
              )}
              <span className="truncate">{t.title}</span>
            </div>
            <span className="text-[10px] text-muted">{t.duration}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col">
        <div className="mb-3">
          <h3 className="font-semibold text-primary">{tutorial.title}</h3>
          <p className="text-xs text-muted">{tutorial.description}</p>
          {isComplete && (
            <span className="text-xs text-emerald-400 flex items-center gap-1 mt-1">
              <CheckCircle2 size={12} /> Tamamlandı
            </span>
          )}
        </div>

        <div className="flex gap-1 mb-4">
          {tutorial.steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full ${
                i <= stepIndex ? 'bg-orange-500' : 'bg-surface-hover'
              }`}
            />
          ))}
        </div>

        <div className="flex-1 bg-surface-hover border border-border rounded-xl p-4">
          <p className="text-xs text-orange-400 font-medium mb-1">
            Adım {stepIndex + 1}/{tutorial.steps.length}: {step.title}
          </p>
          <p className="text-sm text-primary leading-relaxed mb-3">{step.description}</p>
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg px-3 py-2">
            <p className="text-xs text-orange-400">💡 {step.tip}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4">
          <button
            type="button"
            onClick={prev}
            disabled={stepIndex === 0}
            className="btn-secondary flex items-center gap-1 disabled:opacity-40"
          >
            <ChevronLeft size={14} /> Geri
          </button>

          <div className="flex gap-2">
            {(step.action === 'set_request' || step.action === 'send') && (
              <button type="button" onClick={applyStep} className="btn-secondary flex items-center gap-1">
                <Play size={14} />
                {step.action === 'send' ? 'Uygula & Gönder' : 'Uygula'}
              </button>
            )}
            <button type="button" onClick={next} className="btn-primary flex items-center gap-1">
              {stepIndex === tutorial.steps.length - 1 ? 'Bitir' : 'İleri'}
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
