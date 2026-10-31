import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, Calendar, Zap } from 'lucide-react';
import { formatRupiah } from '../lib/moneyEngine';

export default function HealthBanner({ health, meta }) {
  const config = {
    critical: {
      wrapper: 'bg-red-50 border-red-200',
      iconBg: 'bg-red-100 text-red-600',
      titleColor: 'text-red-800',
      messageColor: 'text-red-600',
      badgeBg: 'bg-red-100 text-red-700 border-red-200',
      Icon: AlertOctagon,
    },
    warning: {
      wrapper: 'bg-amber-50 border-amber-200',
      iconBg: 'bg-amber-100 text-amber-600',
      titleColor: 'text-amber-800',
      messageColor: 'text-amber-600',
      badgeBg: 'bg-amber-100 text-amber-700 border-amber-200',
      Icon: AlertTriangle,
    },
    safe: {
      wrapper: 'bg-emerald-50 border-emerald-200',
      iconBg: 'bg-emerald-100 text-emerald-600',
      titleColor: 'text-emerald-800',
      messageColor: 'text-emerald-600',
      badgeBg: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      Icon: ShieldCheck,
    },
  }[health.status] || {
    wrapper: 'bg-emerald-50 border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-600',
    titleColor: 'text-emerald-800',
    messageColor: 'text-emerald-600',
    badgeBg: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Icon: ShieldCheck,
  };

  const IconComponent = config.Icon;

  return (
    <div className={`rounded-[6px] border p-4 ${config.wrapper}`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Status & Message */}
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-[6px] flex-shrink-0 ${config.iconBg}`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className={`font-semibold text-sm ${config.titleColor}`}>{health.title}</h2>
              <span className={`text-[11px] px-2 py-0.5 rounded-[4px] font-semibold border ${config.badgeBg}`}>
                {health.expenseRatio}% Terpakai
              </span>
            </div>
            <p className={`text-xs mt-1 leading-relaxed ${config.messageColor}`}>
              {health.message}
            </p>
          </div>
        </div>

        {/* Right: Quick Stats */}
        <div className="flex items-center gap-2 flex-wrap md:flex-nowrap border-t md:border-t-0 border-slate-200 pt-3 md:pt-0">
          <div className="bg-white border border-slate-200 rounded-[6px] px-3 py-2 min-w-[120px]">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Jatah Harian Aman</span>
            </div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {formatRupiah(health.safeDailyAllowance)}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-[6px] px-3 py-2 min-w-[100px]">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
              <Calendar className="w-3.5 h-3.5 text-[#0078d4]" />
              <span>Sisa Waktu</span>
            </div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {meta.remainingDays} Hari Lagi
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
