import { useState, useEffect } from 'react';
import { Play, Plus, Trash2, ExternalLink, FileCode, Check, Terminal } from 'lucide-react';

interface CodeFile {
  id: string;
  name: string;
  language: 'javascript' | 'html' | 'css' | 'python' | 'json';
  content: string;
}

const STORAGE_KEY = 'korvana-vscode-files';

const DEFAULT_FILES: CodeFile[] = [
  {
    id: '1',
    name: 'index.js',
    language: 'javascript',
    content: `// Welcome to Korvana OS VS Code!\n// Changes auto-save automatically.\n\nfunction greet(name) {\n  return \`Hello from \${name}!\`;\n}\n\nconsole.log(greet('Korvana OS'));\nconsole.log('2 + 2 =', 2 + 2);\n`,
  },
  {
    id: '2',
    name: 'index.html',
    language: 'html',
    content: `<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    body { font-family: system-ui; background: #0f172a; color: #38bdf8; display: grid; place-items: center; height: 100vh; margin: 0; }\n    h1 { font-size: 2rem; }\n  </style>\n</head>\n<body>\n  <h1>Hello Korvana OS 🚀</h1>\n</body>\n</html>`,
  },
  {
    id: '3',
    name: 'main.py',
    language: 'python',
    content: `# Python scratchpad (auto-saved)\ndef hello():\n    print("Hello from Python!")\n\nhello()\n`,
  },
];

function detectLang(name: string): CodeFile['language'] {
  if (name.endsWith('.html')) return 'html';
  if (name.endsWith('.css')) return 'css';
  if (name.endsWith('.py')) return 'python';
  if (name.endsWith('.json')) return 'json';
  return 'javascript';
}

export function VSCodeApp() {
  const [files, setFiles] = useState<CodeFile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_FILES;
  });

  const [activeId, setActiveId] = useState<string>(files[0]?.id || '1');
  const [output, setOutput] = useState<string>('');
  const [htmlPreview, setHtmlPreview] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string>('Auto-saved');

  const activeFile = files.find((f) => f.id === activeId) || files[0];

  // Auto-save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      setSavedAt(`Saved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`);
    } catch {}
  }, [files]);

  const updateContent = (content: string) => {
    setFiles((prev) => prev.map((f) => (f.id === activeFile.id ? { ...f, content } : f)));
  };

  const handleNewFile = () => {
    const name = prompt('Enter file name (e.g. app.js, page.html):', 'script.js');
    if (!name?.trim()) return;
    const newFile: CodeFile = {
      id: Date.now().toString(),
      name: name.trim(),
      language: detectLang(name.trim()),
      content: `// ${name.trim()}\n`,
    };
    setFiles((prev) => [...prev, newFile]);
    setActiveId(newFile.id);
  };

  const handleDeleteFile = (id: string) => {
    if (files.length <= 1) return;
    const next = files.filter((f) => f.id !== id);
    setFiles(next);
    if (activeId === id) setActiveId(next[0].id);
  };

  const handleRun = () => {
    if (!activeFile) return;
    if (activeFile.language === 'html') {
      setHtmlPreview(activeFile.content);
      setOutput('Rendered HTML preview.');
      return;
    }
    setHtmlPreview(null);
    if (activeFile.language === 'javascript') {
      const logs: string[] = [];
      const customConsole = {
        log: (...args: unknown[]) => logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
        error: (...args: unknown[]) => logs.push('ERROR: ' + args.map(String).join(' ')),
        warn: (...args: unknown[]) => logs.push('WARN: ' + args.map(String).join(' ')),
      };
      try {
        // eslint-disable-next-line no-new-func
        const fn = new Function('console', activeFile.content);
        const result = fn(customConsole);
        if (result !== undefined) logs.push(`→ ${String(result)}`);
        setOutput(logs.length > 0 ? logs.join('\n') : '(Executed with no console output)');
      } catch (err) {
        setOutput(`Error: ${err instanceof Error ? err.message : String(err)}`);
      }
      return;
    }
    if (activeFile.language === 'json') {
      try {
        JSON.parse(activeFile.content);
        setOutput('✓ Valid JSON');
      } catch (err) {
        setOutput(`Invalid JSON: ${err instanceof Error ? err.message : String(err)}`);
      }
      return;
    }
    setOutput(`Saved ${activeFile.name}. Use "Open vscode.dev" or an online compiler to execute ${activeFile.language}.`);
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#1e1e1e] text-white font-sans select-none">
      {/* Top Toolbar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#252526] border-b border-white/10 text-xs">
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-blue-400" />
          <span className="font-semibold text-white/90">VS Code</span>
          <span className="text-white/40">—</span>
          <span className="text-white/70">{activeFile?.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-emerald-400 flex items-center gap-1">
            <Check className="w-3 h-3" /> {savedAt}
          </span>
          <button
            type="button"
            onClick={handleRun}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors"
          >
            <Play className="w-3 h-3" /> Run
          </button>
          <a
            href="https://vscode.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors"
          >
            <ExternalLink className="w-3 h-3" /> vscode.dev
          </a>
        </div>
      </div>

      {/* Main Split */}
      <div className="flex-1 flex min-h-0">
        {/* Explorer Sidebar */}
        <div className="w-44 bg-[#252526] border-r border-white/10 flex flex-col shrink-0">
          <div className="flex items-center justify-between px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-white/50">
            <span>Explorer</span>
            <button
              type="button"
              onClick={handleNewFile}
              className="p-0.5 hover:bg-white/10 rounded text-white/70 hover:text-white"
              title="New File"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-1 space-y-0.5">
            {files.map((file) => (
              <div
                key={file.id}
                onClick={() => setActiveId(file.id)}
                className={`group flex items-center justify-between px-2 py-1.5 rounded text-xs cursor-pointer ${
                  file.id === activeId ? 'bg-[#37373d] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
              >
                <span className="truncate">{file.name}</span>
                {files.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFile(file.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 hover:text-red-400 p-0.5"
                    title="Delete"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Editor & Output */}
        <div className="flex-1 flex flex-col min-w-0">
          <textarea
            value={activeFile?.content || ''}
            onChange={(e) => updateContent(e.target.value)}
            spellCheck={false}
            className="flex-1 w-full bg-[#1e1e1e] text-[#d4d4d4] font-mono text-sm p-4 outline-none resize-none leading-relaxed"
          />

          {/* Output / Preview Panel */}
          <div className="h-36 bg-[#181818] border-t border-white/10 flex flex-col">
            <div className="flex items-center justify-between px-3 py-1 bg-[#252526] text-[10px] uppercase tracking-wider text-white/60">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3 h-3" /> {htmlPreview ? 'Preview' : 'Output'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setOutput('');
                  setHtmlPreview(null);
                }}
                className="hover:text-white"
              >
                Clear
              </button>
            </div>
            {htmlPreview ? (
              <iframe
                title="HTML Preview"
                sandbox="allow-scripts"
                srcDoc={htmlPreview}
                className="flex-1 w-full bg-white"
              />
            ) : (
              <pre className="flex-1 p-3 font-mono text-xs text-emerald-400 overflow-y-auto whitespace-pre-wrap">
                {output || '// Click Run to execute JavaScript, validate JSON, or preview HTML...'}
              </pre>
            )}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-3 py-0.5 bg-[#007acc] text-[11px] text-white">
        <span>{activeFile?.language.toUpperCase()}</span>
        <span>UTF-8 • Auto-Save ON</span>
      </div>
    </div>
  );
}
