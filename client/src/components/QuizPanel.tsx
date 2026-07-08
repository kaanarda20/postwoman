import { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Trophy } from 'lucide-react';
import { QUIZZES } from '../lib/quizzes';

interface QuizPanelProps {
  passedQuizzes: string[];
  onQuizPass: (quizId: string, score: number) => void;
}

export function QuizPanel({ passedQuizzes, onQuizPass }: QuizPanelProps) {
  const [selectedId, setSelectedId] = useState(QUIZZES[0].id);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});

  const quiz = QUIZZES.find((q) => q.id === selectedId)!;
  const question = quiz.questions[questionIndex];
  const isPassed = passedQuizzes.includes(quiz.id);

  const reset = () => {
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setCorrectCount(0);
    setFinished(false);
    setAnswers({});
  };

  const selectQuiz = (id: string) => {
    setSelectedId(id);
    reset();
  };

  const submitAnswer = () => {
    if (!selectedAnswer) return;
    const correct = selectedAnswer === question.correctId;
    const newAnswers = { ...answers, [question.id]: correct };
    setAnswers(newAnswers);
    if (correct) setCorrectCount((c) => c + 1);
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (questionIndex < quiz.questions.length - 1) {
      setQuestionIndex(questionIndex + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setFinished(true);
      const score = Math.round(
        (Object.values(answers).filter(Boolean).length / quiz.questions.length) * 100,
      );
      if (score >= quiz.passingScore && !passedQuizzes.includes(quiz.id)) {
        onQuizPass(quiz.id, score);
      }
    }
  };

  const finalScore = finished
    ? Math.round((Object.values(answers).filter(Boolean).length / quiz.questions.length) * 100)
    : 0;

  return (
    <div className="flex gap-4 h-[380px]">
      <div className="w-44 shrink-0 border border-border rounded-lg overflow-auto">
        {QUIZZES.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => selectQuiz(q.id)}
            className={`w-full text-left px-3 py-2 text-xs border-b border-border/50 cursor-pointer ${
              selectedId === q.id ? 'bg-orange-500/10 text-orange-400' : 'text-muted hover:text-primary'
            }`}
          >
            <div className="flex items-center gap-1">
              {passedQuizzes.includes(q.id) && (
                <CheckCircle2 size={10} className="text-emerald-400 shrink-0" />
              )}
              {q.title}
            </div>
            <span className="text-[10px] text-muted">{q.questions.length} soru</span>
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col">
        {finished ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
            <div className="text-5xl">
              {finalScore >= quiz.passingScore ? '🎉' : '📖'}
            </div>
            <h3 className="text-xl font-bold text-primary">
              {finalScore >= quiz.passingScore ? 'Tebrikler!' : 'Tekrar dene'}
            </h3>
            <p className="text-sm text-muted">
              Skor: <span className="font-bold text-primary">{finalScore}%</span> — Geçme notu:{' '}
              {quiz.passingScore}%
            </p>
            <p className="text-xs text-muted">
              {correctCount}/{quiz.questions.length} doğru
            </p>
            {finalScore >= quiz.passingScore && !isPassed && (
              <p className="text-sm text-emerald-400 flex items-center gap-1">
                <Trophy size={16} /> Quiz geçildi! Rozet kazandın.
              </p>
            )}
            <button type="button" onClick={reset} className="btn-secondary flex items-center gap-1">
              <RotateCcw size={14} /> Tekrar dene
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-muted">
                Soru {questionIndex + 1}/{quiz.questions.length}
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded ${
                  question.difficulty === 'easy'
                    ? 'text-emerald-400 bg-emerald-500/10'
                    : question.difficulty === 'medium'
                      ? 'text-amber-400 bg-amber-500/10'
                      : 'text-red-400 bg-red-500/10'
                }`}
              >
                {question.difficulty}
              </span>
            </div>

            <div className="h-1 bg-surface-hover rounded-full mb-4 overflow-hidden">
              <div
                className="h-full bg-orange-500 transition-all"
                style={{ width: `${((questionIndex + 1) / quiz.questions.length) * 100}%` }}
              />
            </div>

            <p className="font-medium text-primary mb-4 leading-relaxed">{question.question}</p>

            <div className="space-y-2 flex-1">
              {question.options.map((opt) => {
                let style = 'border-border hover:border-orange-500/30';
                if (showExplanation) {
                  if (opt.id === question.correctId) style = 'border-emerald-500/50 bg-emerald-500/10';
                  else if (opt.id === selectedAnswer) style = 'border-red-500/50 bg-red-500/10';
                } else if (selectedAnswer === opt.id) {
                  style = 'border-orange-500/50 bg-orange-500/10';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={showExplanation}
                    onClick={() => setSelectedAnswer(opt.id)}
                    className={`w-full text-left px-4 py-2.5 text-sm border rounded-lg transition-all cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span className="text-muted mr-2 font-mono text-xs">{opt.id.toUpperCase()}.</span>
                    {opt.text}
                    {showExplanation && opt.id === question.correctId && (
                      <CheckCircle2 size={14} className="inline ml-2 text-emerald-400" />
                    )}
                    {showExplanation && opt.id === selectedAnswer && opt.id !== question.correctId && (
                      <XCircle size={14} className="inline ml-2 text-red-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {showExplanation && (
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2 mt-3">
                <p className="text-xs text-blue-400">{question.explanation}</p>
              </div>
            )}

            <div className="flex justify-end mt-4">
              {!showExplanation ? (
                <button
                  type="button"
                  onClick={submitAnswer}
                  disabled={!selectedAnswer}
                  className="btn-primary text-xs"
                >
                  Cevapla
                </button>
              ) : (
                <button type="button" onClick={nextQuestion} className="btn-primary text-xs">
                  {questionIndex < quiz.questions.length - 1 ? 'Sonraki soru' : 'Sonuçları gör'}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
