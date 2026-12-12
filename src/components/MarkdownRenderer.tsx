import React, { useState } from 'react';
import { Check, Copy, Download, Sparkles } from 'lucide-react';

function sanitizeSvgMarkup(rawSvg: string): string {
  // Strip script tags, foreignObject, and inline event handlers before rendering
  return rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
    .replace(/javascript:/gi, '');
}

function SvgArtworkCard({ svgCode }: { svgCode: string }) {
  const cleanSvg = sanitizeSvgMarkup(svgCode);

  const handleDownloadSvg = () => {
    const blob = new Blob([cleanSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chatreals-arte-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = () => {
    const img = new Image();
    const svgBlob = new Blob([cleanSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `chatreals-arte-${Date.now()}.png`;
        a.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  // Render SVG safely via data URL inside <img> so scripts can never execute in DOM
  const svgDataUri = `data:image/svg+xml;utf8,${encodeURIComponent(cleanSvg)}`;

  return (
    <div className="my-3 rounded-2xl border border-pink-200/70 dark:border-pink-900/50 bg-pink-50/40 dark:bg-zinc-900/80 overflow-hidden">
      <div className="p-4 flex items-center justify-center bg-white dark:bg-zinc-950">
        <img
          src={svgDataUri}
          alt="Ilustração gerada pelo ChatReals"
          className="max-h-80 w-auto rounded-xl object-contain"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="px-4 py-2.5 flex items-center justify-between gap-3 border-t border-pink-100 dark:border-zinc-800 text-xs">
        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-zinc-400 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-pink-600" />
          Arte Vetorial ChatReals
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:border-pink-400 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            SVG
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pink-600 text-white hover:bg-pink-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            PNG
          </button>
        </div>
      </div>
    </div>
  );
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  if (language.toLowerCase() === 'svg' && code.includes('<svg')) {
    return <SvgArtworkCard svgCode={code} />;
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-950 text-slate-100 overflow-hidden text-sm">
      <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900 border-b border-slate-800 text-xs text-slate-400">
        <span>{language || 'código'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copiado' : 'Copiar'}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[13px] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-950 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-pink-50 dark:bg-zinc-800 text-pink-700 dark:text-pink-300 text-[0.875em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-pink-600 dark:text-pink-400 underline underline-offset-2 hover:text-pink-700"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownRenderer({ content }: { content: string }) {
  // Split fenced code blocks first
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 text-[15.5px] leading-[1.68] text-slate-900 dark:text-zinc-100 break-words">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const lang = firstNewline !== -1 ? inner.slice(0, firstNewline).trim() : '';
          const code = firstNewline !== -1 ? inner.slice(firstNewline + 1) : inner;
          return <CodeBlock key={segIdx} language={lang} code={code} />;
        }

        const blocks = segment
          .split(/\n{2,}/)
          .map((b) => b.trim())
          .filter(Boolean);

        return blocks.map((block, bIdx) => {
          const lines = block.split('\n');

          // Heading
          const hMatch = lines[0].match(/^(#{1,3})\s+(.*)$/);
          if (hMatch && lines.length === 1) {
            const level = hMatch[1].length;
            const cls =
              level === 1
                ? 'text-xl font-bold text-slate-950 dark:text-white mt-2'
                : level === 2
                ? 'text-lg font-semibold text-slate-950 dark:text-white mt-2'
                : 'text-base font-semibold text-slate-900 dark:text-zinc-100 mt-1';
            return (
              <div key={`${segIdx}-${bIdx}`} className={cls}>
                {renderInline(hMatch[2])}
              </div>
            );
          }

          // Bullet list
          if (lines.every((l) => /^[-*•]\s+/.test(l.trim()))) {
            return (
              <ul key={`${segIdx}-${bIdx}`} className="list-disc pl-5 space-y-1.5">
                {lines.map((l, li) => (
                  <li key={li}>{renderInline(l.trim().replace(/^[-*•]\s+/, ''))}</li>
                ))}
              </ul>
            );
          }

          // Numbered list
          if (lines.every((l) => /^\d+\.\s+/.test(l.trim()))) {
            return (
              <ol key={`${segIdx}-${bIdx}`} className="list-decimal pl-5 space-y-1.5">
                {lines.map((l, li) => (
                  <li key={li}>{renderInline(l.trim().replace(/^\d+\.\s+/, ''))}</li>
                ))}
              </ol>
            );
          }

          // Paragraph (with single linebreaks preserved cleanly)
          return (
            <p key={`${segIdx}-${bIdx}`} className="whitespace-pre-wrap">
              {lines.map((l, li) => (
                <React.Fragment key={li}>
                  {renderInline(l)}
                  {li < lines.length - 1 ? <br /> : null}
                </React.Fragment>
              ))}
            </p>
          );
        });
      })}
    </div>
  );
}
