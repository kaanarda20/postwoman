export interface Badge {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string;
  requirement: string;
  check: (ctx: BadgeContext) => boolean;
}

export interface BadgeContext {
  completedTutorials: string[];
  completedExercises: string[];
  passedQuizzes: string[];
  totalRequests: number;
  hasSuccessfulRequest: boolean;
  hasErrorRequest: boolean;
  glossaryViews: number;
}

export interface Certificate {
  id: string;
  title: string;
  subtitle: string;
  requirements: string[];
  requiredBadges: string[];
  emoji: string;
}

export const BADGES: Badge[] = [
  {
    id: 'first-request',
    title: 'İlk Adım',
    description: 'İlk başarılı API isteğini attın',
    emoji: '🚀',
    color: 'from-orange-500 to-amber-500',
    requirement: '1 başarılı istek gönder',
    check: (ctx) => ctx.hasSuccessfulRequest,
  },
  {
    id: 'tutorial-complete',
    title: 'Öğrenci',
    description: 'İlk tutorial\'ı tamamladın',
    emoji: '📚',
    color: 'from-emerald-500 to-teal-500',
    requirement: '1 tutorial bitir',
    check: (ctx) => ctx.completedTutorials.length >= 1,
  },
  {
    id: 'tutorial-master',
    title: 'Tutorial Ustası',
    description: 'Tüm tutorial\'ları tamamladın',
    emoji: '🎓',
    color: 'from-blue-500 to-indigo-500',
    requirement: '4 tutorial bitir',
    check: (ctx) => ctx.completedTutorials.length >= 4,
  },
  {
    id: 'exercise-rookie',
    title: 'Pratikçi',
    description: '3 alıştırma tamamladın',
    emoji: '💪',
    color: 'from-purple-500 to-pink-500',
    requirement: '3 alıştırma bitir',
    check: (ctx) => ctx.completedExercises.length >= 3,
  },
  {
    id: 'exercise-master',
    title: 'Alıştırma Şampiyonu',
    description: 'Tüm alıştırmaları tamamladın',
    emoji: '🏆',
    color: 'from-amber-500 to-orange-500',
    requirement: '6 alıştırma bitir',
    check: (ctx) => ctx.completedExercises.length >= 6,
  },
  {
    id: 'quiz-pass',
    title: 'Bilgin',
    description: 'İlk quiz\'i geçtin',
    emoji: '🧠',
    color: 'from-cyan-500 to-blue-500',
    requirement: '1 quiz geç (%70+)',
    check: (ctx) => ctx.passedQuizzes.length >= 1,
  },
  {
    id: 'quiz-master',
    title: 'Quiz Ustası',
    description: 'Tüm quiz\'leri geçtin',
    emoji: '🎯',
    color: 'from-red-500 to-rose-500',
    requirement: '3 quiz geç',
    check: (ctx) => ctx.passedQuizzes.length >= 3,
  },
  {
    id: 'error-explorer',
    title: 'Hata Avcısı',
    description: 'Bir hata aldın ve öğrendin — hatalar öğretir!',
    emoji: '🔍',
    color: 'from-zinc-500 to-zinc-600',
    requirement: 'En az 1 hatalı istek at',
    check: (ctx) => ctx.hasErrorRequest,
  },
  {
    id: 'power-user',
    title: 'Power User',
    description: '50 istek gönderdin',
    emoji: '⚡',
    color: 'from-yellow-500 to-amber-500',
    requirement: '50 istek gönder',
    check: (ctx) => ctx.totalRequests >= 50,
  },
  {
    id: 'completionist',
    title: 'Completionist',
    description: 'Tutorial + Alıştırma + Quiz hepsini tamamla',
    emoji: '👑',
    color: 'from-violet-500 to-purple-600',
    requirement: 'Tüm içerikleri bitir',
    check: (ctx) =>
      ctx.completedTutorials.length >= 4 &&
      ctx.completedExercises.length >= 6 &&
      ctx.passedQuizzes.length >= 3,
  },
];

export const CERTIFICATES: Certificate[] = [
  {
    id: 'api-beginner',
    title: 'API Beginner Certificate',
    subtitle: 'Postwoman API Temelleri Sertifikası',
    emoji: '📜',
    requirements: [
      'İlk API isteğini at',
      '1 tutorial tamamla',
      '1 quiz geç',
    ],
    requiredBadges: ['first-request', 'tutorial-complete', 'quiz-pass'],
  },
  {
    id: 'api-intermediate',
    title: 'API Intermediate Certificate',
    subtitle: 'Postwoman REST & Auth Sertifikası',
    emoji: '🏅',
    requirements: [
      'Tüm tutorial\'ları tamamla',
      '3 alıştırma bitir',
      '2 quiz geç',
    ],
    requiredBadges: ['tutorial-master', 'exercise-rookie', 'quiz-pass'],
  },
  {
    id: 'api-expert',
    title: 'API Expert Certificate',
    subtitle: 'Postwoman Uzmanlık Sertifikası',
    emoji: '🎖️',
    requirements: [
      'Tüm tutorial, alıştırma ve quiz\'leri tamamla',
      'Completionist rozetini kazan',
    ],
    requiredBadges: ['completionist'],
  },
];

export function getEarnedBadges(ctx: BadgeContext): Badge[] {
  return BADGES.filter((b) => b.check(ctx));
}

export function getEarnedCertificates(ctx: BadgeContext): Certificate[] {
  const earnedIds = new Set(getEarnedBadges(ctx).map((b) => b.id));
  return CERTIFICATES.filter((c) => c.requiredBadges.every((id) => earnedIds.has(id)));
}

export function getNextBadges(ctx: BadgeContext): Badge[] {
  const earned = new Set(getEarnedBadges(ctx).map((b) => b.id));
  return BADGES.filter((b) => !earned.has(b.id)).slice(0, 3);
}
