import { useState } from 'react';
import { Play, ExternalLink, BookOpen } from 'lucide-react';
import { VIDEO_LESSONS } from '../lib/videoLessons';

interface VideoLessonsPanelProps {
  watchedVideos: string[];
  onVideoWatched: (id: string) => void;
  onOpenTutorial?: (tutorialId: string) => void;
}

export function VideoLessonsPanel({
  watchedVideos,
  onVideoWatched,
  onOpenTutorial,
}: VideoLessonsPanelProps) {
  const [selectedId, setSelectedId] = useState(VIDEO_LESSONS[0].id);
  const [playing, setPlaying] = useState(false);

  const lesson = VIDEO_LESSONS.find((v) => v.id === selectedId)!;
  const watched = watchedVideos.includes(lesson.id);

  const selectLesson = (id: string) => {
    setSelectedId(id);
    setPlaying(false);
  };

  const startVideo = () => {
    setPlaying(true);
    if (!watched) onVideoWatched(lesson.id);
  };

  return (
    <div className="flex gap-4 h-[380px]">
      <div className="w-44 shrink-0 border border-border rounded-lg overflow-auto">
        {VIDEO_LESSONS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => selectLesson(v.id)}
            className={`w-full text-left px-3 py-2 text-xs border-b border-border/50 cursor-pointer ${
              selectedId === v.id ? 'bg-orange-500/10 text-orange-400' : 'text-muted hover:text-primary'
            }`}
          >
            <div className="flex items-center gap-1">
              {watchedVideos.includes(v.id) && (
                <span className="text-emerald-400 text-[10px]">✓</span>
              )}
              <span className="truncate">{v.title}</span>
            </div>
            <span className="text-[10px] text-muted">{v.duration}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="mb-3">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-primary">{lesson.title}</h3>
            <span className="text-[10px] px-1.5 py-0.5 bg-surface-hover rounded text-muted">
              {lesson.category}
            </span>
          </div>
          <p className="text-xs text-muted mt-1">{lesson.description}</p>
        </div>

        <div className="relative aspect-video bg-black rounded-xl overflow-hidden mb-3 shrink-0">
          {playing ? (
            <iframe
              src={`https://www.youtube.com/embed/${lesson.videoId}?autoplay=1&rel=0`}
              title={lesson.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={startVideo}
              className="w-full h-full flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-zinc-900 transition-colors group"
            >
              <div className="w-14 h-14 rounded-full bg-orange-500/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Play size={24} className="text-white ml-1" fill="white" />
              </div>
              <span className="text-xs text-muted">Videoyu oynat — {lesson.duration}</span>
            </button>
          )}
        </div>

        <div className="flex-1 overflow-auto space-y-3">
          <div>
            <p className="text-xs font-semibold text-primary mb-1">Konular</p>
            <div className="flex flex-wrap gap-1">
              {lesson.topics.map((t) => (
                <span key={t} className="text-[10px] px-1.5 py-0.5 bg-surface-hover rounded text-muted">
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-primary mb-1">Önemli çıkarımlar</p>
            <ul className="space-y-1">
              {lesson.keyTakeaways.map((k, i) => (
                <li key={i} className="text-xs text-muted flex gap-2">
                  <span className="text-orange-400 shrink-0">•</span>
                  {k}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex gap-2">
            <a
              href={`https://www.youtube.com/watch?v=${lesson.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-[10px] flex items-center gap-1"
            >
              <ExternalLink size={10} /> YouTube'da aç
            </a>
            {lesson.relatedTutorial && onOpenTutorial && (
              <button
                type="button"
                onClick={() => onOpenTutorial(lesson.relatedTutorial!)}
                className="btn-secondary text-[10px] flex items-center gap-1"
              >
                <BookOpen size={10} /> İlgili tutorial
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
