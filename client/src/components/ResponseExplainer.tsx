import type { ApiResponse } from '../types';
import { getStatusInfo } from '../lib/statusCodes';
import { formatJson } from '../utils';

interface ResponseExplainerProps {
  response: ApiResponse;
  level: 'junior' | 'senior';
}

export function ResponseExplainer({ response, level }: ResponseExplainerProps) {
  const statusInfo = getStatusInfo(response.status);
  const bodyPreview = formatJson(response.body);
  const headerCount = Object.keys(response.headers || {}).length;
  const isJson = bodyPreview.trim().startsWith('{') || bodyPreview.trim().startsWith('[');

  if (level === 'junior') {
    return (
      <div className="space-y-4">
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
          <p className="text-xs font-semibold text-emerald-400 mb-2">📊 Status Code: {response.status}</p>
          <p className="text-sm text-primary">
            {statusInfo
              ? `${statusInfo.emoji} ${statusInfo.junior}`
              : response.status >= 200 && response.status < 300
                ? '✅ Başarılı! İstek çalıştı.'
                : '⚠️ Bir sorun var — Açıklama sekmesine bak.'}
          </p>
          {statusInfo && (
            <p className="text-xs text-muted mt-2">Ne yapmalısın: {statusInfo.action}</p>
          )}
        </div>

        <ExplainBlock
          title="⏱️ Süre"
          content={`${response.duration} milisaniye sürdü. 1000ms = 1 saniye. ${response.duration < 500 ? 'Hızlı!' : response.duration < 2000 ? 'Normal.' : 'Yavaş — sunucu meşgul olabilir.'}`}
        />

        <ExplainBlock
          title="📦 Boyut"
          content={`Yanıt ${response.size} byte. ${response.size < 1024 ? 'Küçük yanıt.' : 'Büyük veri — sayfalama düşün.'}`}
        />

        <ExplainBlock
          title="📋 Headers"
          content={`${headerCount} adet header geldi. En önemlileri:
• content-type → veri formatı (${response.headers['content-type'] || 'belirtilmemiş'})
• cache-control → önbellekleme kuralları
• set-cookie → oturum bilgisi (login sonrası)`}
        />

        <ExplainBlock
          title="📄 Body"
          content={
            isJson
              ? `JSON formatında veri geldi. Her alan bir bilgi parçası:
${bodyPreview.slice(0, 300)}${bodyPreview.length > 300 ? '...' : ''}

JSON'da: "key": value şeklinde oku. Stringler tırnak içinde, sayılar çıplak.`
              : `Metin formatında yanıt: ${bodyPreview.slice(0, 200)}`
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 text-sm">
      <div className="border border-border rounded-xl p-4">
        <p className="font-mono text-primary mb-2">
          HTTP/1.1 {response.status} {response.statusText}
        </p>
        <p className="text-muted text-xs">
          {statusInfo?.senior || 'Non-standard or informational status.'}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="border border-border rounded-lg p-2">
          <p className="text-muted">TTFB / Duration</p>
          <p className="font-mono text-primary">{response.duration}ms</p>
        </div>
        <div className="border border-border rounded-lg p-2">
          <p className="text-muted">Payload Size</p>
          <p className="font-mono text-primary">{response.size} bytes</p>
        </div>
        <div className="border border-border rounded-lg p-2">
          <p className="text-muted">Header Count</p>
          <p className="font-mono text-primary">{headerCount}</p>
        </div>
      </div>

      <ExplainBlock
        title="Response Headers Analysis"
        content={Object.entries(response.headers || {})
          .slice(0, 8)
          .map(([k, v]) => `• ${k}: ${v}`)
          .join('\n') || 'No headers'}
      />

      <ExplainBlock
        title="Body Structure"
        content={
          isJson
            ? `Content-Type suggests JSON. Top-level type: ${Array.isArray(response.body) ? 'array' : typeof response.body}. Keys: ${
                typeof response.body === 'object' && response.body
                  ? Object.keys(response.body as object).join(', ')
                  : 'N/A'
              }`
            : 'Non-JSON response body.'
        }
      />
    </div>
  );
}

function ExplainBlock({ title, content }: { title: string; content: string }) {
  return (
    <div className="border border-border rounded-xl p-3">
      <p className="text-xs font-semibold text-primary mb-1.5">{title}</p>
      <p className="text-xs text-muted leading-relaxed whitespace-pre-wrap">{content}</p>
    </div>
  );
}
