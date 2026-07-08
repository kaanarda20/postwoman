import { useState } from 'react';
import { Award, Lock, Download, Share2 } from 'lucide-react';
import {
  BADGES,
  CERTIFICATES,
  getEarnedBadges,
  getEarnedCertificates,
  getNextBadges,
  type BadgeContext,
} from '../lib/badges';

interface BadgesPanelProps {
  ctx: BadgeContext;
  userName?: string;
}

export function BadgesPanel({ ctx, userName = 'Öğrenci' }: BadgesPanelProps) {
  const [tab, setTab] = useState<'badges' | 'certificates'>('badges');
  const [selectedCert, setSelectedCert] = useState<string | null>(null);

  const earned = getEarnedBadges(ctx);
  const earnedIds = new Set(earned.map((b) => b.id));
  const certificates = getEarnedCertificates(ctx);
  const nextBadges = getNextBadges(ctx);

  const downloadCertificate = (certId: string) => {
    const cert = CERTIFICATES.find((c) => c.id === certId);
    if (!cert) return;

    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 560;
    const ctx2d = canvas.getContext('2d')!;

    const grad = ctx2d.createLinearGradient(0, 0, 800, 560);
    grad.addColorStop(0, '#18181b');
    grad.addColorStop(1, '#27272a');
    ctx2d.fillStyle = grad;
    ctx2d.fillRect(0, 0, 800, 560);

    ctx2d.strokeStyle = '#f97316';
    ctx2d.lineWidth = 4;
    ctx2d.strokeRect(20, 20, 760, 520);

    ctx2d.fillStyle = '#f97316';
    ctx2d.font = 'bold 48px Inter, sans-serif';
    ctx2d.textAlign = 'center';
    ctx2d.fillText(cert.emoji, 400, 100);

    ctx2d.fillStyle = '#fafafa';
    ctx2d.font = 'bold 32px Inter, sans-serif';
    ctx2d.fillText(cert.title, 400, 180);

    ctx2d.fillStyle = '#a1a1aa';
    ctx2d.font = '18px Inter, sans-serif';
    ctx2d.fillText(cert.subtitle, 400, 220);

    ctx2d.fillStyle = '#fafafa';
    ctx2d.font = '24px Inter, sans-serif';
    ctx2d.fillText(userName, 400, 300);

    ctx2d.fillStyle = '#71717a';
    ctx2d.font = '14px Inter, sans-serif';
    ctx2d.fillText(`Postwoman — ${new Date().toLocaleDateString('tr-TR')}`, 400, 480);

    const link = document.createElement('a');
    link.download = `postwoman-certificate-${certId}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('badges')}
          className={`px-3 py-1 text-xs rounded cursor-pointer ${
            tab === 'badges' ? 'bg-orange-500/20 text-orange-400' : 'text-muted'
          }`}
        >
          Rozetler ({earned.length}/{BADGES.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('certificates')}
          className={`px-3 py-1 text-xs rounded cursor-pointer ${
            tab === 'certificates' ? 'bg-orange-500/20 text-orange-400' : 'text-muted'
          }`}
        >
          Sertifikalar ({certificates.length}/{CERTIFICATES.length})
        </button>
      </div>

      {tab === 'badges' && (
        <>
          <div className="grid grid-cols-3 gap-2 max-h-[280px] overflow-auto">
            {BADGES.map((badge) => {
              const unlocked = earnedIds.has(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`border rounded-xl p-3 text-center transition-all ${
                    unlocked
                      ? 'border-orange-500/30 bg-orange-500/5'
                      : 'border-border opacity-50 grayscale'
                  }`}
                >
                  <div className="text-2xl mb-1">{unlocked ? badge.emoji : '🔒'}</div>
                  <p className="text-xs font-semibold text-primary">{badge.title}</p>
                  <p className="text-[10px] text-muted mt-0.5">{badge.description}</p>
                </div>
              );
            })}
          </div>

          {nextBadges.length > 0 && (
            <div className="border border-border rounded-xl p-3">
              <p className="text-xs font-semibold text-primary mb-2">Sıradaki rozetler</p>
              <ul className="space-y-1">
                {nextBadges.map((b) => (
                  <li key={b.id} className="text-xs text-muted flex items-center gap-2">
                    <Lock size={10} />
                    <span>{b.emoji}</span>
                    <span className="text-primary">{b.title}</span>
                    <span className="text-muted">— {b.requirement}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {tab === 'certificates' && (
        <div className="space-y-3 max-h-[320px] overflow-auto">
          {CERTIFICATES.map((cert) => {
            const unlocked = certificates.some((c) => c.id === cert.id);
            return (
              <div
                key={cert.id}
                className={`border rounded-xl overflow-hidden ${
                  unlocked ? 'border-orange-500/30' : 'border-border opacity-70'
                }`}
              >
                <div
                  className={`p-4 ${unlocked ? 'bg-gradient-to-r from-orange-500/10 to-amber-500/10' : 'bg-surface-hover'}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-3xl">{unlocked ? cert.emoji : '🔒'}</span>
                    <div className="flex-1">
                      <h4 className="font-semibold text-primary text-sm">{cert.title}</h4>
                      <p className="text-xs text-muted">{cert.subtitle}</p>
                      <ul className="mt-2 space-y-0.5">
                        {cert.requirements.map((r, i) => (
                          <li key={i} className="text-[10px] text-muted flex items-center gap-1">
                            {unlocked ? '✓' : '○'} {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {unlocked && (
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => downloadCertificate(cert.id)}
                          className="p-1.5 text-muted hover:text-orange-400 cursor-pointer"
                          title="PNG indir"
                        >
                          <Download size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedCert(cert.id)}
                          className="p-1.5 text-muted hover:text-orange-400 cursor-pointer"
                          title="Görüntüle"
                        >
                          <Share2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {selectedCert && certificates.some((c) => c.id === selectedCert) && (
            <CertificatePreview
              cert={CERTIFICATES.find((c) => c.id === selectedCert)!}
              userName={userName}
              onClose={() => setSelectedCert(null)}
              onDownload={() => downloadCertificate(selectedCert)}
            />
          )}
        </div>
      )}
    </div>
  );
}

function CertificatePreview({
  cert,
  userName,
  onClose,
  onDownload,
}: {
  cert: (typeof CERTIFICATES)[0];
  userName: string;
  onClose: () => void;
  onDownload: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70">
      <div className="bg-zinc-900 border-2 border-orange-500 rounded-2xl p-8 max-w-lg w-full text-center relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 text-muted hover:text-primary cursor-pointer"
        >
          ×
        </button>
        <Award size={48} className="text-orange-400 mx-auto mb-4" />
        <p className="text-4xl mb-2">{cert.emoji}</p>
        <h2 className="text-xl font-bold text-white mb-1">{cert.title}</h2>
        <p className="text-sm text-zinc-400 mb-6">{cert.subtitle}</p>
        <p className="text-2xl font-semibold text-orange-400 mb-2">{userName}</p>
        <p className="text-xs text-zinc-500">{new Date().toLocaleDateString('tr-TR', { dateStyle: 'long' })}</p>
        <button type="button" onClick={onDownload} className="btn-primary mt-6 flex items-center gap-2 mx-auto">
          <Download size={14} /> PNG İndir
        </button>
      </div>
    </div>
  );
}
