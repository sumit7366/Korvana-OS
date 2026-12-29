import React, { useState } from 'react';
import { ExternalLink, ShieldCheck, FileText, Table, Presentation, MessageCircle, Music, Code2, Video, BookOpen } from 'lucide-react';

interface WebAppProps {
  appId: string;
  title: string;
  url?: string;
}

export const WebAppEmbed: React.FC<WebAppProps> = ({ appId, title, url }) => {
  const [officeTab, setOfficeTab] = useState<'word' | 'excel' | 'ppt'>('word');
  const [docText, setDocText] = useState('# Korvane OS Document\n\nStart typing your document here...');
  const [waMessage, setWaMessage] = useState('');
  const [waChats, setWaChats] = useState([
    { id: 1, sender: 'Korvane Team', text: 'Welcome to WhatsApp Web on Korvane OS!', time: '10:30 AM', me: false },
    { id: 2, sender: 'You', text: 'Looks super clean and fast!', time: '10:31 AM', me: true },
  ]);

  if (appId === 'msoffice') {
    return (
      <div className="h-full flex flex-col bg-slate-900 text-white">
        <div className="flex items-center justify-between px-4 py-2 bg-slate-800/80 border-b border-white/10">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setOfficeTab('word')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                officeTab === 'word' ? 'bg-blue-600 text-white' : 'bg-white/10 hover:bg-white/15'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Word
            </button>
            <button
              onClick={() => setOfficeTab('excel')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                officeTab === 'excel' ? 'bg-emerald-600 text-white' : 'bg-white/10 hover:bg-white/15'
              }`}
            >
              <Table className="w-3.5 h-3.5" /> Excel
            </button>
            <button
              onClick={() => setOfficeTab('ppt')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                officeTab === 'ppt' ? 'bg-orange-600 text-white' : 'bg-white/10 hover:bg-white/15'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" /> PowerPoint
            </button>
          </div>
          <span className="text-xs text-white/60">Microsoft 365 • Korvane OS</span>
        </div>

        <div className="flex-1 p-4 overflow-auto">
          {officeTab === 'word' && (
            <textarea
              value={docText}
              onChange={(e) => setDocText(e.target.value)}
              className="w-full h-full bg-white text-slate-900 p-6 rounded-xl shadow-lg font-sans text-sm focus:outline-none resize-none"
            />
          )}
          {officeTab === 'excel' && (
            <div className="bg-white text-slate-900 rounded-xl overflow-hidden shadow-lg">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border p-2 w-10"></th>
                    {['A', 'B', 'C', 'D', 'E'].map((col) => (
                      <th key={col} className="border p-2 font-semibold text-left">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5, 6].map((row) => (
                    <tr key={row}>
                      <td className="border p-2 bg-slate-50 font-semibold text-center">{row}</td>
                      {['A', 'B', 'C', 'D', 'E'].map((col) => (
                        <td key={col} className="border p-1">
                          <input
                            type="text"
                            defaultValue={row === 1 && col === 'A' ? 'Korvane OS' : ''}
                            className="w-full px-1 py-0.5 focus:outline-none focus:bg-blue-50"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {officeTab === 'ppt' && (
            <div className="h-full flex items-center justify-center bg-slate-950 rounded-xl border border-white/10 p-8">
              <div className="w-full max-w-xl aspect-video bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl shadow-2xl p-8 flex flex-col justify-center items-center text-center">
                <h2 className="text-2xl font-bold mb-2">Korvane OS Presentation</h2>
                <p className="text-sm text-white/80">Click to edit slide subtitle</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (appId === 'whatsapp') {
    return (
      <div className="h-full flex flex-col bg-[#0b141a] text-white">
        <div className="px-4 py-3 bg-[#202c33] flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-sm font-semibold">WhatsApp Web</div>
              <div className="text-[11px] text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> End-to-end encrypted
              </div>
            </div>
          </div>
          <a
            href="https://web.whatsapp.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20"
          >
            Open Web <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="flex-1 p-4 space-y-2.5 overflow-y-auto">
          {waChats.map((c) => (
            <div key={c.id} className={`flex ${c.me ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] px-3 py-2 rounded-2xl text-xs ${
                  c.me ? 'bg-[#005c4b] text-white' : 'bg-[#202c33] text-white/90'
                }`}
              >
                <div>{c.text}</div>
                <div className="text-[10px] text-white/50 text-right mt-1">{c.time}</div>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!waMessage.trim()) return;
            setWaChats((prev) => [
              ...prev,
              {
                id: Date.now(),
                sender: 'You',
                text: waMessage.trim(),
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                me: true,
              },
            ]);
            setWaMessage('');
          }}
          className="p-3 bg-[#202c33] flex items-center gap-2"
        >
          <input
            type="text"
            value={waMessage}
            onChange={(e) => setWaMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-[#2a3942] text-white text-xs px-3.5 py-2 rounded-full focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold"
          >
            Send
          </button>
        </form>
      </div>
    );
  }

  const iconMap: Record<string, React.ReactNode> = {
    spotify: <Music className="w-10 h-10 text-emerald-400" />,
    vscode: <Code2 className="w-10 h-10 text-sky-400" />,
    youtube: <Video className="w-10 h-10 text-red-500" />,
    notion: <BookOpen className="w-10 h-10 text-white" />,
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 text-white">
      <div className="px-4 py-2 bg-slate-900 border-b border-white/10 flex items-center justify-between text-xs">
        <span className="font-semibold">{title}</span>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-blue-400 hover:text-blue-300"
          >
            Open in Tab <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
      {url ? (
        <iframe
          src={url}
          title={title}
          className="flex-1 w-full border-0 bg-white"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center">
          {iconMap[appId]}
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-xs text-white/60 max-w-sm">
            Installed and ready on Korvane OS.
          </p>
        </div>
      )}
    </div>
  );
};
