import { useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCw, Home, ExternalLink, Search, ShieldCheck } from 'lucide-react';

type SearchEngine = 'google' | 'duckduckgo' | 'bing' | 'brave';

const SEARCH_ENGINES: Record<SearchEngine, { label: string; url: (q: string) => string }> = {
  google: { label: 'Google', url: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}` },
  duckduckgo: { label: 'DuckDuckGo', url: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}` },
  bing: { label: 'Bing', url: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}` },
  brave: { label: 'Brave', url: (q) => `https://search.brave.com/search?q=${encodeURIComponent(q)}` },
};

const QUICK_LINKS = [
  { name: 'Google', url: 'https://www.google.com/' },
  { name: 'YouTube', url: 'https://www.youtube.com/' },
  { name: 'GitHub', url: 'https://github.com/' },
  { name: 'VS Code', url: 'https://vscode.dev/' },
  { name: 'WhatsApp', url: 'https://web.whatsapp.com/' },
  { name: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Main_Page' },
];

export function KorvanaBrowser() {
  const [engine, setEngine] = useState<SearchEngine>('google');
  const [input, setInput] = useState('');
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const navigate = (raw: string, openExternal = false) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const isUrl = /^https?:\/\//i.test(trimmed) || /^[\w-]+\.[a-z]{2,}/i.test(trimmed);
    const target = isUrl
      ? (/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`)
      : SEARCH_ENGINES[engine].url(trimmed);

    if (openExternal) {
      window.open(target, '_blank', 'noopener,noreferrer');
      return;
    }

    const nextHist = [...history.slice(0, historyIdx + 1), target];
    setHistory(nextHist);
    setHistoryIdx(nextHist.length - 1);
    setCurrentUrl(target);
    setInput(target);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(input);
  };

  const goBack = () => {
    if (historyIdx <= 0) {
      setCurrentUrl(null);
      setInput('');
      setHistoryIdx(-1);
      return;
    }
    const idx = historyIdx - 1;
    setHistoryIdx(idx);
    setCurrentUrl(history[idx]);
    setInput(history[idx]);
  };

  const goForward = () => {
    if (historyIdx >= history.length - 1) return;
    const idx = historyIdx + 1;
    setHistoryIdx(idx);
    setCurrentUrl(history[idx]);
    setInput(history[idx]);
  };

  return (
    <div className="h-full w-full flex flex-col bg-neutral-950 text-white">
      {/* Top Browser Chrome */}
      <div className="flex items-center gap-2 px-3 py-2 bg-neutral-900/95 border-b border-white/10">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goBack}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white"
            title="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goForward}
            disabled={historyIdx >= history.length - 1}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white disabled:opacity-30"
            title="Forward"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => currentUrl && setCurrentUrl(`${currentUrl.split('#')[0]}`)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white"
            title="Reload"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => { setCurrentUrl(null); setInput(''); }}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white"
            title="Home"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>

        {/* Address / Search Bar */}
        <form onSubmit={handleSubmit} className="flex-1 flex items-center gap-2 bg-black/40 border border-white/10 rounded-full px-3 py-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Search ${SEARCH_ENGINES[engine].label} or enter website URL...`}
            className="flex-1 bg-transparent text-xs text-white outline-none placeholder:text-white/40"
          />
          <button type="submit" className="text-white/60 hover:text-white">
            <Search className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Search Engine Selector */}
        <select
          value={engine}
          onChange={(e) => setEngine(e.target.value as SearchEngine)}
          className="bg-white/10 border border-white/10 rounded-lg px-2 py-1 text-[11px] text-white outline-none"
          title="Default Search Engine"
        >
          {(Object.keys(SEARCH_ENGINES) as SearchEngine[]).map((k) => (
            <option key={k} value={k} className="bg-neutral-900">
              {SEARCH_ENGINES[k].label}
            </option>
          ))}
        </select>

        {currentUrl && (
          <button
            type="button"
            onClick={() => window.open(currentUrl, '_blank', 'noopener,noreferrer')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-[11px] font-medium"
            title="Open in Real Browser Tab"
          >
            <ExternalLink className="w-3 h-3" /> Open
          </button>
        )}
      </div>

      {/* Viewport */}
      {currentUrl ? (
        <div className="flex-1 flex flex-col min-h-0">
          <iframe
            title="Korvana Browser"
            src={currentUrl}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            className="flex-1 w-full bg-white"
          />
          <div className="px-3 py-1 bg-neutral-900 border-t border-white/10 text-[11px] text-white/50 flex items-center justify-between">
            <span>Some sites block embedded frames for security.</span>
            <button
              type="button"
              onClick={() => window.open(currentUrl, '_blank', 'noopener,noreferrer')}
              className="text-blue-400 hover:underline"
            >
              Open directly in browser tab →
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-6 p-6 bg-linear-to-b from-slate-900 to-neutral-950">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-white">Korvana Browser</h1>
            <p className="text-xs text-white/50 mt-1">Default Search: {SEARCH_ENGINES[engine].label} • Ad-Shield Active</p>
          </div>

          <form onSubmit={handleSubmit} className="w-full max-w-md flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-2.5 backdrop-blur-xl">
            <Search className="w-4 h-4 text-white/60" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Search with ${SEARCH_ENGINES[engine].label} or type URL...`}
              className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/40"
            />
            <button
              type="button"
              onClick={() => navigate(input || 'https://www.google.com', true)}
              className="text-xs px-3 py-1 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-medium"
            >
              Go
            </button>
          </form>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 max-w-lg w-full">
            {QUICK_LINKS.map((site) => (
              <button
                key={site.name}
                type="button"
                onClick={() => navigate(site.url, true)}
                className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors text-xs text-white/85"
              >
                <ExternalLink className="w-4 h-4 text-blue-400" />
                <span>{site.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
