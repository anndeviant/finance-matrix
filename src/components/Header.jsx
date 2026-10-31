import React from 'react';
import { Wallet, RefreshCw, ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';

export default function Header({ meta, health, onRefresh, loading }) {
  const badge = {
    critical: { bg: 'bg-red-50 border-red-200 text-red-700', icon: AlertOctagon },
    warning: { bg: 'bg-amber-50 border-amber-200 text-amber-700', icon: AlertTriangle },
    safe: { bg: 'bg-emerald-50 border-emerald-200 text-emerald-700', icon: ShieldCheck },
  }[health.status] || { bg: 'bg-emerald-50 border-emerald-200 text-emerald-700', icon: ShieldCheck };

  const Icon = badge.icon;

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[6px] bg-[#0078d4] flex items-center justify-center">
            <Wallet className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-slate-900 text-sm tracking-tight">Devi Finance</h1>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              {meta.monthName} {meta.year} · Day {meta.currentDay} of {meta.totalDays}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border text-xs font-semibold ${badge.bg}`}>
            <Icon className="w-3.5 h-3.5" />
            <span>{health.badgeText}</span>
          </div>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 rounded-[6px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#0078d4]' : ''}`} />
          </button>
        </div>
      </div>
    </header>
  );
}
