import React from 'react';
import { Home, Target, History } from 'lucide-react';

export default function TabNavigation({ activeTab, onTabChange, transactionsCount, plansCount }) {
  const tabs = [
    { id: 'overview', label: 'Home', icon: Home, badge: null },
    { id: 'plans', label: 'Plan', icon: Target, badge: plansCount },
    { id: 'transactions', label: 'History', icon: History, badge: transactionsCount },
  ];

  return (
    <div className="flex items-center p-1 bg-white border border-slate-200 rounded-[6px]">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const IconComponent = tab.icon;

        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-[4px] text-xs font-semibold transition-colors ${
              isActive
                ? 'bg-[#0078d4] text-white'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <IconComponent className="w-4 h-4" />
            <span className="truncate">{tab.label}</span>
            {tab.badge !== null && tab.badge > 0 && (
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[4px] leading-none ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
