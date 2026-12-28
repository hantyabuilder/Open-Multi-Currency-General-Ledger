import React, { useState } from 'react';
import { triggerSeed } from '../services/api';
import { Terminal, CheckCircle2, RefreshCw, Copy, Check } from 'lucide-react';

export const DevOpsView: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);

  const dockerfileContent = `FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install
COPY . .
RUN pnpm build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/server.ts ./server.ts
RUN npm install -g pnpm && pnpm install --prod
EXPOSE 3000
CMD ["pnpm", "dev"]`;

  const handleCopy = () => {
    navigator.clipboard.writeText(dockerfileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetSeed = async () => {
    setSeeding(true);
    setSeedMsg(null);
    try {
      const res = await triggerSeed();
      setSeedMsg(res.message);
    } catch (e: any) {
      setSeedMsg('Seeding failed');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <Terminal className="w-5 h-5 text-indigo-400" />
          <span>Docker, DevOps & Database Seeder (open-multicurrency-general-ledger)</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Production containerization configuration, GitHub repository files, and one-click database re-seeding.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-bold text-white text-base">Database Seeder (`pnpm db:seed`)</h3>
            <p className="text-xs text-slate-400">Pre-populates entities, 45+ IFRS accounts, FX rates, and journal entries.</p>
          </div>
          <button
            onClick={handleResetSeed}
            disabled={seeding}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 shadow-lg shadow-emerald-600/20"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{seeding ? 'Seeding...' : 'Run Database Seeder'}</span>
          </button>
        </div>

        {seedMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-xl text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{seedMsg}</span>
          </div>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-white text-base">Dockerfile (Production Deployment)</h3>
          <button
            onClick={handleCopy}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition border border-slate-700"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Dockerfile'}</span>
          </button>
        </div>

        <pre className="bg-slate-950 p-4 rounded-xl font-mono text-xs text-emerald-400 overflow-x-auto border border-slate-800">
          {dockerfileContent}
        </pre>
      </div>
    </div>
  );
};
