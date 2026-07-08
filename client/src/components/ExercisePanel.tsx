import { useState } from 'react';
import { Lightbulb, CheckCircle2, RotateCcw } from 'lucide-react';
import { EXERCISES } from '../lib/exercises';
import type { ApiRequest } from '../types';
import { migrateRequest } from '../utils';

interface ExercisePanelProps {
  onLoadRequest: (request: Partial<ApiRequest>) => void;
  completedExercises: string[];
  onComplete: (id: string) => void;
  currentRequest: ApiRequest;
  currentResponse: { status: number; body: unknown } | null;
}

export function ExercisePanel({
  onLoadRequest,
  completedExercises,
  onComplete,
  currentRequest,
  currentResponse,
}: ExercisePanelProps) {
  const [selectedId, setSelectedId] = useState(EXERCISES[0].id);
  const [hintIndex, setHintIndex] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const exercise = EXERCISES.find((e) => e.id === selectedId)!;
  const isDone = completedExercises.includes(exercise.id);
  const passed = exercise.check(currentRequest, currentResponse);

  const checkAnswer = () => {
    if (passed) {
      onComplete(exercise.id);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const difficultyColor = {
    easy: 'text-emerald-400',
    medium: 'text-amber-400',
    hard: 'text-red-400',
  };

  return (
    <div className="flex gap-4 h-[380px]">
      <div className="w-44 shrink-0 border border-border rounded-lg overflow-auto">
        {EXERCISES.map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => {
              setSelectedId(e.id);
              setHintIndex(0);
              setShowSuccess(false);
            }}
            className={`w-full text-left px-3 py-2 text-xs border-b border-border/50 cursor-pointer ${
              selectedId === e.id ? 'bg-orange-500/10 text-orange-400' : 'text-muted hover:text-primary'
            }`}
          >
            <div className="flex items-center gap-1">
              {completedExercises.includes(e.id) && (
                <CheckCircle2 size={10} className="text-emerald-400" />
              )}
              {e.title}
            </div>
            <span className={`text-[10px] ${difficultyColor[e.difficulty]}`}>{e.difficulty}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col">
        <div className="mb-3">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-primary">{exercise.title}</h3>
            <span className={`text-[10px] px-1.5 py-0.5 rounded ${difficultyColor[exercise.difficulty]} bg-surface-hover`}>
              {exercise.difficulty}
            </span>
          </div>
          <p className="text-xs text-muted mt-1">{exercise.description}</p>
        </div>

        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 mb-3">
          <p className="text-xs font-semibold text-blue-400 mb-1">🎯 Hedef</p>
          <p className="text-sm text-primary">{exercise.goal}</p>
        </div>

        {showSuccess && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 mb-3 animate-pulse">
            <p className="text-sm text-emerald-400">{exercise.successMessage}</p>
          </div>
        )}

        {isDone && !showSuccess && (
          <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg px-3 py-2 mb-3 flex items-center gap-2">
            <CheckCircle2 size={14} className="text-emerald-400" />
            <span className="text-xs text-emerald-400">Bu alıştırmayı tamamladın!</span>
          </div>
        )}

        <div className="flex-1 bg-surface-hover border border-border rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-primary flex items-center gap-1">
              <Lightbulb size={12} className="text-amber-400" /> İpuçları
            </p>
            <button
              type="button"
              onClick={() => setHintIndex(0)}
              className="text-[10px] text-muted hover:text-primary cursor-pointer flex items-center gap-0.5"
            >
              <RotateCcw size={10} /> Sıfırla
            </button>
          </div>
          <ul className="space-y-1.5">
            {exercise.hints.slice(0, hintIndex + 1).map((h, i) => (
              <li key={i} className="text-xs text-muted flex gap-2">
                <span className="text-orange-400 font-mono shrink-0">{i + 1}.</span>
                {h}
              </li>
            ))}
          </ul>
          {hintIndex < exercise.hints.length - 1 && (
            <button
              type="button"
              onClick={() => setHintIndex(hintIndex + 1)}
              className="mt-2 text-xs text-orange-400 hover:underline cursor-pointer"
            >
              + Sonraki ipucunu göster
            </button>
          )}
        </div>

        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={() => onLoadRequest(migrateRequest(exercise.starterRequest))}
            className="btn-secondary text-xs"
          >
            Başlangıç yükle
          </button>
          <button type="button" onClick={checkAnswer} className="btn-primary text-xs flex-1">
            {passed ? '✓ Doğru! Tamamla' : 'Kontrol et'}
          </button>
        </div>

        {!passed && currentResponse && (
          <p className="text-xs text-muted mt-2 text-center">
            Henüz hedefe ulaşmadın — ipuçlarını takip et ve tekrar dene.
          </p>
        )}
      </div>
    </div>
  );
}
