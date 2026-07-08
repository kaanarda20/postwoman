import { useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  Play,
  Target,
  Globe,
  Hash,
  GitBranch,
  Sparkles,
  CheckCircle2,
  Brain,
  Award,
  Video,
} from 'lucide-react';
import { Modal } from './Modal';
import { GlossaryPanel } from './GlossaryPanel';
import { TutorialRunner } from './TutorialRunner';
import { ExercisePanel } from './ExercisePanel';
import { SampleApisPanel } from './SampleApisPanel';
import { StatusCodePanel } from './StatusCodePanel';
import { RequestFlowPanel } from './RequestFlowPanel';
import { QuizPanel } from './QuizPanel';
import { BadgesPanel } from './BadgesPanel';
import { VideoLessonsPanel } from './VideoLessonsPanel';
import { getEarnedBadges, type BadgeContext } from '../lib/badges';
import type { ApiRequest } from '../types';

type HubTab =
  | 'start'
  | 'glossary'
  | 'tutorials'
  | 'exercises'
  | 'samples'
  | 'status'
  | 'flow'
  | 'quiz'
  | 'videos'
  | 'badges';

interface LearningHubProps {
  open: boolean;
  onClose: () => void;
  onLoadRequest: (request: Partial<ApiRequest>) => void;
  onSendRequest: () => void;
  completedTutorials: string[];
  completedExercises: string[];
  passedQuizzes: string[];
  watchedVideos: string[];
  onTutorialComplete: (id: string) => void;
  onExerciseComplete: (id: string) => void;
  onQuizPass: (id: string, score: number) => void;
  onVideoWatched: (id: string) => void;
  badgeContext: BadgeContext;
  currentRequest: ApiRequest;
  currentResponse: { status: number; body: unknown } | null;
  initialTab?: HubTab;
}

const TABS: { id: HubTab; label: string; icon: React.ReactNode }[] = [
  { id: 'start', label: 'Başlangıç', icon: <Sparkles size={14} /> },
  { id: 'videos', label: 'Video', icon: <Video size={14} /> },
  { id: 'tutorials', label: 'Tutorial', icon: <Play size={14} /> },
  { id: 'exercises', label: 'Alıştırma', icon: <Target size={14} /> },
  { id: 'quiz', label: 'Quiz', icon: <Brain size={14} /> },
  { id: 'badges', label: 'Rozet', icon: <Award size={14} /> },
  { id: 'samples', label: 'Örnek API', icon: <Globe size={14} /> },
  { id: 'glossary', label: 'Sözlük', icon: <BookOpen size={14} /> },
  { id: 'status', label: 'Status', icon: <Hash size={14} /> },
  { id: 'flow', label: 'Akış', icon: <GitBranch size={14} /> },
];

export function LearningHub({
  open,
  onClose,
  onLoadRequest,
  onSendRequest,
  completedTutorials,
  completedExercises,
  passedQuizzes,
  watchedVideos,
  onTutorialComplete,
  onExerciseComplete,
  onQuizPass,
  onVideoWatched,
  badgeContext,
  currentRequest,
  currentResponse,
  initialTab,
}: LearningHubProps) {
  const [tab, setTab] = useState<HubTab>(initialTab || 'start');
  const [tutorialId, setTutorialId] = useState<string | undefined>();

  const totalProgress =
    completedTutorials.length + completedExercises.length + passedQuizzes.length;
  const maxProgress = 4 + 6 + 3;
  const earnedBadges = getEarnedBadges(badgeContext);

  const openTutorialFromVideo = (tutorialId: string) => {
    setTutorialId(tutorialId);
    setTab('tutorials');
  };

  return (
    <Modal open={open} onClose={onClose} title="Öğrenme Merkezi" wide>
      <div className="flex flex-col gap-4 -mt-2">
        <div className="flex items-center gap-3 px-1">
          <GraduationCap size={16} className="text-orange-400" />
          <div className="flex-1">
            <div className="flex justify-between text-xs text-muted mb-1">
              <span>İlerleme · {earnedBadges.length} rozet</span>
              <span>
                {totalProgress}/{maxProgress} tamamlandı
              </span>
            </div>
            <div className="h-1.5 bg-surface-hover rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-500 rounded-full transition-all"
                style={{ width: `${(totalProgress / maxProgress) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-1 flex-wrap border-b border-border pb-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md cursor-pointer transition-colors ${
                tab === t.id
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                  : 'text-muted hover:text-primary'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        <div className="min-h-[380px] max-h-[480px] overflow-auto">
          {tab === 'start' && (
            <StartPanel
              onSelectTab={setTab}
              completedTutorials={completedTutorials}
              completedExercises={completedExercises}
              passedQuizzes={passedQuizzes}
              watchedVideos={watchedVideos}
              badgeCount={earnedBadges.length}
            />
          )}
          {tab === 'videos' && (
            <VideoLessonsPanel
              watchedVideos={watchedVideos}
              onVideoWatched={onVideoWatched}
              onOpenTutorial={openTutorialFromVideo}
            />
          )}
          {tab === 'glossary' && <GlossaryPanel />}
          {tab === 'tutorials' && (
            <TutorialRunner
              onLoadRequest={onLoadRequest}
              onSendRequest={onSendRequest}
              completedTutorials={completedTutorials}
              onComplete={onTutorialComplete}
              onClose={onClose}
              initialTutorialId={tutorialId}
            />
          )}
          {tab === 'exercises' && (
            <ExercisePanel
              onLoadRequest={onLoadRequest}
              completedExercises={completedExercises}
              onComplete={onExerciseComplete}
              currentRequest={currentRequest}
              currentResponse={currentResponse}
            />
          )}
          {tab === 'quiz' && (
            <QuizPanel passedQuizzes={passedQuizzes} onQuizPass={onQuizPass} />
          )}
          {tab === 'badges' && <BadgesPanel ctx={badgeContext} />}
          {tab === 'samples' && (
            <SampleApisPanel onLoadRequest={onLoadRequest} onClose={onClose} />
          )}
          {tab === 'status' && <StatusCodePanel />}
          {tab === 'flow' && <RequestFlowPanel />}
        </div>
      </div>
    </Modal>
  );
}

function StartPanel({
  onSelectTab,
  completedTutorials,
  completedExercises,
  passedQuizzes,
  watchedVideos,
  badgeCount,
}: {
  onSelectTab: (tab: HubTab) => void;
  completedTutorials: string[];
  completedExercises: string[];
  passedQuizzes: string[];
  watchedVideos: string[];
  badgeCount: number;
}) {
  const cards = [
    {
      tab: 'videos' as HubTab,
      title: 'Video Dersler',
      desc: '7 konu anlatım videosu',
      icon: <Video size={20} className="text-red-400" />,
      done: watchedVideos.length,
      total: 7,
    },
    {
      tab: 'tutorials' as HubTab,
      title: 'Tutorial\'lar',
      desc: 'Adım adım rehberli istekler',
      icon: <Play size={20} className="text-emerald-400" />,
      done: completedTutorials.length,
      total: 4,
    },
    {
      tab: 'exercises' as HubTab,
      title: 'Alıştırmalar',
      desc: 'Kendin dene, ipuçlarıyla',
      icon: <Target size={20} className="text-blue-400" />,
      done: completedExercises.length,
      total: 6,
    },
    {
      tab: 'quiz' as HubTab,
      title: 'Quiz',
      desc: 'Bilgini test et',
      icon: <Brain size={20} className="text-purple-400" />,
      done: passedQuizzes.length,
      total: 3,
    },
    {
      tab: 'badges' as HubTab,
      title: 'Rozet & Sertifika',
      desc: `${badgeCount} rozet kazandın`,
      icon: <Award size={20} className="text-amber-400" />,
      done: badgeCount,
      total: 10,
    },
    {
      tab: 'samples' as HubTab,
      title: 'Örnek API\'ler',
      desc: 'Hazır istekler yükle',
      icon: <Globe size={20} className="text-cyan-400" />,
      done: 0,
      total: 0,
    },
    {
      tab: 'glossary' as HubTab,
      title: 'Sözlük',
      desc: '20+ API terimi',
      icon: <BookOpen size={20} className="text-amber-400" />,
      done: 0,
      total: 0,
    },
    {
      tab: 'status' as HubTab,
      title: 'Status Kodları',
      desc: '200, 404, 500...',
      icon: <Hash size={20} className="text-orange-400" />,
      done: 0,
      total: 0,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4">
        <h3 className="font-semibold text-primary mb-1">Postwoman Öğrenme Merkezi</h3>
        <p className="text-sm text-muted leading-relaxed">
          Video izle → Tutorial takip et → Alıştırma yap → Quiz geç → Rozet ve sertifika kazan!
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {cards.map((c) => (
          <button
            key={c.tab}
            type="button"
            onClick={() => onSelectTab(c.tab)}
            className="text-left p-3 border border-border rounded-xl hover:border-orange-500/30 hover:bg-surface-hover transition-all cursor-pointer group"
          >
            <div className="flex items-start justify-between mb-2">
              {c.icon}
              {c.total > 0 && (
                <span className="text-[10px] text-muted flex items-center gap-0.5">
                  {c.done === c.total ? (
                    <CheckCircle2 size={12} className="text-emerald-400" />
                  ) : null}
                  {c.done}/{c.total}
                </span>
              )}
            </div>
            <p className="font-medium text-sm text-primary group-hover:text-orange-400 transition-colors">
              {c.title}
            </p>
            <p className="text-xs text-muted mt-0.5">{c.desc}</p>
          </button>
        ))}
      </div>

      <div className="border border-border rounded-xl p-3">
        <p className="text-xs font-semibold text-primary mb-2">Önerilen öğrenme yolu</p>
        <ol className="text-xs text-muted space-y-1 list-decimal list-inside">
          <li>Video: "API Nedir?" izle</li>
          <li>Tutorial: "İlk API İsteğin" tamamla</li>
          <li>Alıştırma 1-2 yap</li>
          <li>Quiz: HTTP Temelleri geç (%70+)</li>
          <li>Rozet panelinden sertifikanı indir</li>
        </ol>
      </div>
    </div>
  );
}
