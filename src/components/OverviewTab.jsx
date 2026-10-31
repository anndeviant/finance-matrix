import React, { useState, useMemo, useRef } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  CreditCard,
  Home,
  Utensils,
  Shirt,
  Target,
  Calendar,
  X,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { formatRupiah, getLocalDateString } from '../lib/moneyEngine';
import { FilterSelect } from '@/components/ui/dropdown-menu';

const RANGE_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: '1w', label: 'This Week' },
  { value: '1m', label: 'This Month' },
  { value: '3m', label: '3 Months' },
  { value: '6m', label: '6 Months' },
  { value: '1y', label: '1 Year' },
  { value: 'all', label: 'All Time' },
];

const CATEGORY_COLORS = {
  makanan: '#f59e0b',       // Amber
  kost: '#0078d4',          // Microsoft Blue
  keperluan_kost: '#0891b2',// Cyan
  laundry: '#7c3aed',       // Violet
  transportasi: '#2563eb',  // Blue
  belanja: '#db2777',       // Pink
  tagihan: '#059669',       // Emerald
  kesehatan: '#dc2626',     // Red
  hiburan: '#ea580c',       // Orange
  gaji: '#16a34a',          // Green
  freelance: '#0d9488',     // Teal
  bonus: '#ca8a04',         // Yellow
  lainnya: '#64748b',       // Slate
};

const CATEGORY_LABELS = {
  makanan: 'Food & Dining',
  kost: 'Rent & Electricity',
  keperluan_kost: 'Room Supplies',
  laundry: 'Laundry',
  transportasi: 'Transport & Fuel',
  belanja: 'Shopping',
  tagihan: 'Bills & Internet',
  kesehatan: 'Health & Medical',
  hiburan: 'Entertainment',
  gaji: 'Primary Salary',
  freelance: 'Freelance & Side Gig',
  bonus: 'Bonus & Rewards',
  lainnya: 'Other',
};

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

// Custom Tooltip Pie Chart tanpa tanda titik dua ": "
const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-white border border-slate-200 rounded-[4px] px-2.5 py-1.5 shadow-sm text-xs">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="w-2 h-2 rounded-[2px]" style={{ backgroundColor: data.payload.color }} />
          <span className="font-medium text-slate-700">{data.name}</span>
        </div>
        <div className="font-bold text-slate-900">{formatRupiah(data.value)}</div>
      </div>
    );
  }
  return null;
};

export default function OverviewTab({
  allTransactions = [],
  plans = [],
  meta,
}) {
  // 1. Ekstrak daftar bulan unik dari data transaksi
  const availableMonths = useMemo(() => {
    const set = new Set();
    const currentM = `${meta.year}-${String(meta.month).padStart(2, '0')}`;
    set.add(currentM);

    allTransactions.forEach((t) => {
      if (t.trx_date && t.trx_date.length >= 7) {
        set.add(t.trx_date.slice(0, 7)); // 'YYYY-MM'
      }
    });

    return Array.from(set).sort().reverse();
  }, [allTransactions, meta]);

  // State Filter Waktu
  const currentMonthKey = `${meta.year}-${String(meta.month).padStart(2, '0')}`;
  const [selectedRange, setSelectedRange] = useState('1m'); // 'today', '1w', '1m', '3m', '6m', '1y', 'all'
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);

  // State Khusus Bulan untuk Plan Monitoring
  const [planMonth, setPlanMonth] = useState(currentMonthKey);

  // State Drill-Down Interaktif saat klik chart
  const [drilldownCategory, setDrilldownCategory] = useState(null);
  const [drilldownDate, setDrilldownDate] = useState(null);
  const lastTrendClickRef = useRef(0);

  // Handler klik fleksibel: bisa diklik pada batang biru ATAU pada kolom abu-abu di sekitarnya
  const handleTrendClick = (dataOrState) => {
    const now = Date.now();
    if (now - lastTrendClickRef.current < 150) return;
    lastTrendClickRef.current = now;

    let entry = null;
    if (dataOrState?.activePayload?.[0]?.payload) {
      entry = dataOrState.activePayload[0].payload;
    } else if (dataOrState?.activeTooltipIndex !== undefined && trendData[dataOrState.activeTooltipIndex]) {
      entry = trendData[dataOrState.activeTooltipIndex];
    } else if (dataOrState?.fullDate) {
      entry = dataOrState;
    }

    if (entry && entry.fullDate) {
      setDrilldownDate((prev) => (prev === entry.fullDate ? null : entry.fullDate));
      setDrilldownCategory(null);
    }
  };

  // Helper: format 'YYYY-MM' -> 'Oct 2026'
  const formatMonthLabel = (mKey) => {
    if (!mKey || mKey === 'all') return 'All Periods';
    const [y, m] = mKey.split('-');
    const mIdx = parseInt(m, 10) - 1;
    return `${MONTH_NAMES[mIdx] || m} ${y}`;
  };

  // Filter transaksi berdasarkan selectedRange / selectedMonth
  const filteredTransactions = useMemo(() => {
    if (selectedRange === 'all') return allTransactions;

    if (selectedRange === 'today') {
      const todayLocal = getLocalDateString();
      const todayUTC = new Date().toISOString().slice(0, 10);
      return allTransactions.filter((t) => {
        const d = (t.trx_date || '').slice(0, 10);
        return d === todayLocal || d === todayUTC;
      });
    }

    if (selectedRange === '1w') {
      const todayLocal = getLocalDateString();
      const d = new Date(todayLocal);
      d.setDate(d.getDate() - 6);
      const cutoffStr = d.toISOString().slice(0, 10);
      return allTransactions.filter((t) => (t.trx_date || '').slice(0, 10) >= cutoffStr);
    }

    if (selectedRange === '1m') {
      return allTransactions.filter((t) => (t.trx_date || '').startsWith(selectedMonth));
    }

    const monthsBack = selectedRange === '3m' ? 3 : selectedRange === '6m' ? 6 : 12;
    const refDate = new Date();
    const pastDate = new Date(refDate.getFullYear(), refDate.getMonth() - monthsBack + 1, 1);
    const cutoffStr = pastDate.toISOString().slice(0, 10);

    return allTransactions.filter((t) => (t.trx_date || '') >= cutoffStr);
  }, [allTransactions, selectedRange, selectedMonth]);

  // Statistik KPI dari transaksi terfilter
  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    filteredTransactions.forEach((t) => {
      const amt = Number(t.amount) || 0;
      if (t.type === 'income') {
        totalIncome += amt;
        incomeCount++;
      } else {
        totalExpense += amt;
        expenseCount++;
      }
    });

    const netSavings = totalIncome - totalExpense;
    const savingRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

    return {
      totalIncome,
      totalExpense,
      incomeCount,
      expenseCount,
      netSavings,
      savingRate,
    };
  }, [filteredTransactions]);

  // Distribusi Pengeluaran per Kategori
  const categoryMap = useMemo(() => {
    const map = {};
    filteredTransactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const cat = t.category || 'lainnya';
        map[cat] = (map[cat] || 0) + Number(t.amount);
      });
    return map;
  }, [filteredTransactions]);

  const categoryData = useMemo(() => {
    return Object.entries(categoryMap)
      .map(([cat, amount]) => ({
        name: CATEGORY_LABELS[cat] || cat,
        key: cat,
        value: amount,
        color: CATEGORY_COLORS[cat] || '#64748b',
      }))
      .sort((a, b) => b.value - a.value);
  }, [categoryMap]);

  // Tren Pengeluaran Harian / Bulanan
  const trendData = useMemo(() => {
    const showDaily = selectedRange === 'today' || selectedRange === '1w' || selectedRange === '1m';
    if (showDaily) {
      const dailyMap = {};
      filteredTransactions.forEach((t) => {
        const d = t.trx_date;
        if (!d) return;
        const dayStr = d.slice(8, 10);
        if (!dailyMap[d]) dailyMap[d] = { label: dayStr, fullDate: d, expense: 0, income: 0 };
        if (t.type === 'expense') dailyMap[d].expense += Number(t.amount);
        else dailyMap[d].income += Number(t.amount);
      });

      return Object.values(dailyMap).sort((a, b) => a.fullDate.localeCompare(b.fullDate));
    } else {
      const monthlyMap = {};
      filteredTransactions.forEach((t) => {
        const d = t.trx_date;
        if (!d) return;
        const mStr = d.slice(0, 7);
        const [y, m] = mStr.split('-');
        const shortName = `${(MONTH_NAMES[parseInt(m, 10) - 1] || m).slice(0, 3)} '${y.slice(2)}`;

        if (!monthlyMap[mStr]) monthlyMap[mStr] = { label: shortName, fullDate: mStr, expense: 0, income: 0 };
        if (t.type === 'expense') monthlyMap[mStr].expense += Number(t.amount);
        else monthlyMap[mStr].income += Number(t.amount);
      });

      return Object.values(monthlyMap).sort((a, b) => a.fullDate.localeCompare(b.fullDate));
    }
  }, [filteredTransactions, selectedRange]);

  // Rata-rata pengeluaran dinamis sesuai periode terfilter (Harian / Bulanan)
  const avgSpendInfo = useMemo(() => {
    if (selectedRange === 'today') {
      return {
        title: "Today's Spend",
        amount: stats.totalExpense,
        subtitle: 'Total expenses today',
      };
    }

    if (selectedRange === '1w') {
      const daily = stats.totalExpense > 0 ? Math.round(stats.totalExpense / 7) : 0;
      return {
        title: 'Avg. Daily Spend',
        amount: daily,
        subtitle: 'Per day · last 7 days',
      };
    }

    if (selectedRange === '1m') {
      const [year, month] = selectedMonth.split('-').map(Number);
      const now = new Date();
      const isCurrentMonth = now.getFullYear() === year && now.getMonth() + 1 === month;
      const daysInMonth = new Date(year, month, 0).getDate();
      const days = isCurrentMonth ? Math.min(now.getDate(), daysInMonth) : daysInMonth;
      const daily = stats.totalExpense > 0 ? Math.round(stats.totalExpense / Math.max(1, days)) : 0;
      return {
        title: 'Avg. Daily Spend',
        amount: daily,
        subtitle: `Per day · ${isCurrentMonth ? `Day 1-${days}` : `${days} days`}`,
      };
    }

    if (selectedRange === '3m') {
      const monthly = stats.totalExpense > 0 ? Math.round(stats.totalExpense / 3) : 0;
      return {
        title: 'Avg. Monthly Spend',
        amount: monthly,
        subtitle: 'Per month · last 3 months',
      };
    }

    if (selectedRange === '6m') {
      const monthly = stats.totalExpense > 0 ? Math.round(stats.totalExpense / 6) : 0;
      return {
        title: 'Avg. Monthly Spend',
        amount: monthly,
        subtitle: 'Per month · last 6 months',
      };
    }

    if (selectedRange === '1y') {
      const monthly = stats.totalExpense > 0 ? Math.round(stats.totalExpense / 12) : 0;
      return {
        title: 'Avg. Monthly Spend',
        amount: monthly,
        subtitle: 'Per month · last 1 year',
      };
    }

    // 'all'
    const monthsCount = Math.max(1, trendData.length || 1);
    const monthly = stats.totalExpense > 0 ? Math.round(stats.totalExpense / monthsCount) : 0;
    return {
      title: 'Avg. Monthly Spend',
      amount: monthly,
      subtitle: `Per month · ${monthsCount} months recorded`,
    };
  }, [selectedRange, selectedMonth, stats.totalExpense, trendData]);

  // Transaksi untuk Plan Monitoring (berdasarkan planMonth)
  const planTransactions = useMemo(() => {
    return allTransactions.filter((t) => (t.trx_date || '').startsWith(planMonth));
  }, [allTransactions, planMonth]);

  const planExpenseMap = useMemo(() => {
    const map = {};
    planTransactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const cat = t.category || 'lainnya';
        map[cat] = (map[cat] || 0) + Number(t.amount);
      });
    return map;
  }, [planTransactions]);

  const getPlanActual = (plan) => {
    if (plan.category_tag === 'kost') return planExpenseMap['kost'] || 0;
    if (plan.category_tag === 'makanan') return planExpenseMap['makanan'] || 0;
    if (plan.category_tag === 'keperluan_kost') {
      return (planExpenseMap['keperluan_kost'] || 0) + (planExpenseMap['laundry'] || 0);
    }
    return planExpenseMap[plan.category_tag] || 0;
  };

  // Transaksi untuk Drill-Down Detail (Harian atau Bulanan)
  const drilldownList = useMemo(() => {
    if (!drilldownCategory && !drilldownDate) return [];

    return filteredTransactions.filter((t) => {
      if (drilldownCategory && t.category !== drilldownCategory) return false;
      if (drilldownDate) {
        const tDate = t.trx_date || '';
        if (drilldownDate.length === 7) {
          // Mode bulanan (YYYY-MM)
          if (!tDate.startsWith(drilldownDate)) return false;
        } else {
          // Mode harian (YYYY-MM-DD)
          if (tDate !== drilldownDate) return false;
        }
      }
      return true;
    });
  }, [filteredTransactions, drilldownCategory, drilldownDate]);

  const drilldownStats = useMemo(() => {
    let income = 0;
    let expense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    drilldownList.forEach((t) => {
      const amt = Number(t.amount || 0);
      if (t.type === 'income') {
        income += amt;
        incomeCount++;
      } else {
        expense += amt;
        expenseCount++;
      }
    });

    return {
      income,
      expense,
      incomeCount,
      expenseCount,
      totalCount: drilldownList.length,
    };
  }, [drilldownList]);

  // Quick pills pengeluaran kost
  const kostExpense = categoryMap['kost'] || 0;
  const makanExpense = categoryMap['makanan'] || 0;
  const keperluanExpense = (categoryMap['keperluan_kost'] || 0) + (categoryMap['laundry'] || 0);

  // Reset drilldown
  const resetDrilldown = () => {
    setDrilldownCategory(null);
    setDrilldownDate(null);
  };

  return (
    <div className="space-y-3.5">
      {/* 1. TIME PERIOD FILTER (Tanpa card container pembungkus) */}
      <div className="flex items-center justify-end gap-2 px-0.5">
        <div className="flex items-center gap-1.5 text-slate-600">
          <Calendar className="w-3.5 h-3.5 text-[#0078d4] flex-shrink-0" />
          <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">Period:</span>
        </div>

        {selectedRange === '1m' && (
          <FilterSelect
            value={selectedMonth}
            onChange={(val) => {
              setSelectedMonth(val);
              setPlanMonth(val);
            }}
            options={availableMonths.map((m) => ({
              value: m,
              label: formatMonthLabel(m),
            }))}
            align="end"
          />
        )}

        <FilterSelect
          value={selectedRange}
          onChange={(val) => {
            setSelectedRange(val);
            if (val === '1m') {
              setSelectedMonth(currentMonthKey);
              setPlanMonth(currentMonthKey);
            }
          }}
          options={RANGE_OPTIONS}
          align="end"
        />
      </div>

      {/* 2. 4 KARTU STATISTIK (KPI) DI PALING ATAS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Card 1: Pemasukan */}
        <div className="bg-white border border-slate-200 rounded-[6px] p-3 relative overflow-hidden shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Income</span>
            <div className="p-1 rounded-[4px] bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            {formatRupiah(stats.totalIncome)}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">
            {stats.incomeCount} incoming transactions
          </div>
        </div>

        {/* Card 2: Pengeluaran */}
        <div className="bg-white border border-slate-200 rounded-[6px] p-3 relative overflow-hidden shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Expenses</span>
            <div className="p-1 rounded-[4px] bg-red-50 text-red-600">
              <TrendingDown className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            {formatRupiah(stats.totalExpense)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 flex items-center justify-between">
            <span>Transactions:</span>
            <span className="font-semibold text-slate-700">{stats.expenseCount} outgoing</span>
          </div>
        </div>

        {/* Card 3: Sisa Saldo */}
        <div className="bg-white border border-slate-200 rounded-[6px] p-3 relative overflow-hidden shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Net Balance</span>
            <div className="p-1 rounded-[4px] bg-blue-50 text-[#0078d4]">
              <Wallet className="w-3.5 h-3.5" />
            </div>
          </div>
          <div
            className={`text-base sm:text-lg font-bold tracking-tight ${
              stats.netSavings >= 0 ? 'text-slate-900' : 'text-red-600'
            }`}
          >
            {formatRupiah(stats.netSavings)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Savings Rate: <span className="font-semibold text-[#0078d4]">{stats.savingRate}%</span>
          </div>
        </div>

        {/* Card 4: Avg. Daily / Monthly Spend (Dynamic) */}
        <div className="bg-white border border-slate-200 rounded-[6px] p-3 relative overflow-hidden shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">{avgSpendInfo.title}</span>
            <div className="p-1 rounded-[4px] bg-slate-100 text-slate-700">
              <CreditCard className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            {formatRupiah(avgSpendInfo.amount)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {avgSpendInfo.subtitle}
          </div>
        </div>
      </div>

      {/* 3. QUICK SUMMARY KOST (2 BARIS: LABEL DI ATAS, NOMINAL DI BAWAH - BEBAS OVERLAP) */}
      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
        {/* Kost */}
        <div className="bg-white border border-slate-200 rounded-[6px] p-2 sm:p-2.5 shadow-xs flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
            <Home className="w-3 h-3 text-[#0078d4] flex-shrink-0" />
            <span>Rent</span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1 tracking-tight truncate">
            {formatRupiah(kostExpense)}
          </div>
        </div>

        {/* Makan */}
        <div className="bg-white border border-slate-200 rounded-[6px] p-2 sm:p-2.5 shadow-xs flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
            <Utensils className="w-3 h-3 text-amber-600 flex-shrink-0" />
            <span>Food</span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1 tracking-tight truncate">
            {formatRupiah(makanExpense)}
          </div>
        </div>

        {/* Others */}
        <div className="bg-white border border-slate-200 rounded-[6px] p-2 sm:p-2.5 shadow-xs flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
            <Shirt className="w-3 h-3 text-cyan-600 flex-shrink-0" />
            <span>Others</span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1 tracking-tight truncate">
            {formatRupiah(keperluanExpense)}
          </div>
        </div>
      </div>

      {/* 4. CHARTS: TREN & KATEGORI (INTERAKTIF & BISA DIKLIK) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Left: Tren Pengeluaran (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-[6px] p-3.5 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between mb-2.5">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-slate-900 text-xs sm:text-sm tracking-tight">
                  Expense Trend ({(selectedRange === 'today' || selectedRange === '1w' || selectedRange === '1m') ? 'Daily' : 'Monthly'})
                </h3>
                {drilldownDate && (
                  <span className="text-[10px] bg-blue-50 text-[#0078d4] border border-blue-200 px-1.5 py-0.2 rounded font-semibold">
                    {drilldownDate.length === 7 ? formatMonthLabel(drilldownDate) : `Day ${drilldownDate.slice(8, 10)}`}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400">Click a bar to see transaction details</p>
            </div>
            <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-[3px]">
              {selectedRange === '1m' ? formatMonthLabel(selectedMonth) : `${trendData.length} Periods`}
            </span>
          </div>

          {trendData.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center text-slate-400 text-xs">
              No expense data for this period
            </div>
          ) : (
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={trendData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  onClick={handleTrendClick}
                  className="cursor-pointer"
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={10}
                    tickFormatter={(val) => (val >= 1000 ? `${val / 1000}k` : val)}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(241, 245, 249, 0.75)', cursor: 'pointer' }}
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#e2e8f0',
                      borderRadius: '4px',
                      fontSize: '11px',
                      boxShadow: '0 2px 4px rgb(0 0 0 / 0.08)',
                      color: '#0f172a',
                    }}
                    formatter={(val) => [formatRupiah(val), 'Expenses']}
                    labelFormatter={(label, payload) => {
                      if (payload && payload.length > 0) {
                        const fd = payload[0].payload.fullDate;
                        if (fd && fd.length === 7) return `Month: ${formatMonthLabel(fd)}`;
                        return `Date: ${fd}`;
                      }
                      return label;
                    }}
                  />
                  <Bar
                    dataKey="expense"
                    cursor="pointer"
                    onClick={handleTrendClick}
                    radius={[2, 2, 0, 0]}
                  >
                    {trendData.map((entry) => (
                      <Cell
                        key={entry.fullDate}
                        fill={drilldownDate === entry.fullDate ? '#106ebe' : '#0078d4'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Right: Distribusi Kategori Donut Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-[6px] p-3.5 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-slate-900 text-xs sm:text-sm tracking-tight">Expense Categories</h3>
                {drilldownCategory && (
                  <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.2 rounded font-semibold capitalize">
                    {drilldownCategory}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium text-slate-500">
                {categoryData.length} Categories
              </span>
            </div>
            <p className="text-[10px] text-slate-400">Click a slice to filter details</p>
          </div>

          {categoryData.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center text-slate-400 text-xs">
              No expense transactions yet
            </div>
          ) : (
            <div className="flex items-center gap-3 my-1.5">
              <div className="h-32 w-32 flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={32}
                      outerRadius={52}
                      paddingAngle={3}
                      cursor="pointer"
                      onClick={(entry) => {
                        if (entry && entry.key) {
                          setDrilldownCategory(entry.key);
                          setDrilldownDate(null);
                        }
                      }}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          stroke={drilldownCategory === entry.key ? '#0f172a' : 'transparent'}
                          strokeWidth={drilldownCategory === entry.key ? 2 : 0}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend List */}
              <div className="flex-1 space-y-1 overflow-hidden">
                {categoryData.slice(0, 4).map((cat) => {
                  const pct = stats.totalExpense > 0 ? Math.round((cat.value / stats.totalExpense) * 100) : 0;
                  const isSelected = drilldownCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      onClick={() => {
                        setDrilldownCategory(isSelected ? null : cat.key);
                        setDrilldownDate(null);
                      }}
                      className={`w-full flex items-center justify-between text-xs py-0.5 px-1 rounded-[3px] transition-colors text-left ${
                        isSelected ? 'bg-slate-100 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-2 h-2 rounded-[2px] flex-shrink-0" style={{ backgroundColor: cat.color }} />
                        <span className="text-slate-700 truncate font-medium text-[11px]">{cat.name}</span>
                      </div>
                      <span className="font-semibold text-slate-900 ml-1.5 text-[11px]">{pct}%</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="text-[10px] text-slate-500 text-right pt-1.5 border-t border-slate-100 flex items-center justify-between">
            <span>Total Expenses:</span>
            <span className="font-semibold text-slate-900">{formatRupiah(stats.totalExpense)}</span>
          </div>
        </div>
      </div>

      {/* 5. PANEL DRILL-DOWN INTERAKTIF (DITARUH DI BAWAH TREN & KATEGORI - Permintaan User) */}
      {(drilldownCategory || drilldownDate) && (
        <div className="bg-white border-2 border-[#0078d4]/40 rounded-[6px] p-3 shadow-sm space-y-2.5 transition-all">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-slate-900 text-xs sm:text-sm">
                {drilldownCategory
                  ? `Category Details: ${CATEGORY_LABELS[drilldownCategory] || drilldownCategory}`
                  : drilldownDate?.length === 7
                  ? `Transactions in ${formatMonthLabel(drilldownDate)}`
                  : `Transactions on ${drilldownDate}`}
              </h3>
              <span className="text-[11px] text-slate-500">
                {drilldownStats.income > 0 && drilldownStats.expense > 0 ? (
                  <>
                    ({drilldownStats.totalCount} trxs • Expense: <strong className="text-slate-900">{formatRupiah(drilldownStats.expense)}</strong> • Income: <strong className="text-emerald-600">+{formatRupiah(drilldownStats.income)}</strong>)
                  </>
                ) : drilldownStats.expense > 0 ? (
                  <>
                    ({drilldownStats.totalCount} expenses • Total: <strong className="text-slate-900">{formatRupiah(drilldownStats.expense)}</strong>)
                  </>
                ) : (
                  <>
                    ({drilldownStats.totalCount} transactions • Total: <strong className="text-emerald-600">{formatRupiah(drilldownStats.income)}</strong>)
                  </>
                )}
              </span>
            </div>

            <button
              onClick={resetDrilldown}
              className="p-1 rounded-[4px] text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Close Details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {drilldownList.length === 0 ? (
            <div className="py-3 text-center text-slate-400 text-xs">
              No transaction records found for this filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto pr-1">
              {drilldownList.map((trx) => (
                <div key={trx.id} className="py-2 flex items-center justify-between text-xs hover:bg-slate-50 px-1.5 rounded-[4px] transition-colors">
                  {/* Left: Description & Category (2 rows, larger fonts) */}
                  <div className="min-w-0 flex-1 pr-3">
                    <div className="font-semibold text-slate-900 truncate text-xs sm:text-sm">
                      {trx.description || 'No description'}
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 capitalize mt-0.5">
                      {CATEGORY_LABELS[trx.category] || (trx.category || 'other').replace('_', ' ')}
                    </div>
                  </div>

                  {/* Right: Amount (top) & Date (bottom) */}
                  <div className="flex flex-col items-end flex-shrink-0 text-right">
                    <div
                      className={`font-bold text-xs sm:text-sm tracking-tight ${
                        trx.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                      }`}
                    >
                      {trx.type === 'income' ? '+' : '-'} {formatRupiah(Number(trx.amount))}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {trx.trx_date}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. MONITORING PROGRES ALOKASI PLAN (BISA PILIH BULAN TERTENTU) */}
      <div className="bg-white border border-slate-200 rounded-[6px] p-3.5 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#0078d4] flex-shrink-0" />
              <h3 className="font-semibold text-slate-900 text-xs sm:text-sm tracking-tight truncate">
                Plan & Budget Monitoring
              </h3>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5 truncate hidden sm:block">
              Monthly budget targets & expense tracking
            </p>
          </div>

          {/* Month Selector */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="text-[11px] text-slate-500 font-medium">Month:</span>
            <FilterSelect
              value={planMonth}
              onChange={(val) => setPlanMonth(val)}
              options={availableMonths.map((m) => ({
                value: m,
                label: formatMonthLabel(m),
              }))}
              align="end"
            />
          </div>
        </div>

        {plans.length === 0 ? (
          <div className="py-6 text-center text-slate-400 text-xs">
            No financial plans yet. Create one in the Plan tab.
          </div>
        ) : (
          <div className="space-y-2.5">
            {plans.map((plan) => {
              const isBudget = plan.type === 'budget';
              const usedAmount = isBudget ? getPlanActual(plan) : Number(plan.current_amount || 0);
              const targetAmount = Number(plan.target_amount);
              const pct = targetAmount > 0 ? Math.round((usedAmount / targetAmount) * 100) : 0;
              const displayPct = Math.min(100, pct);
              const isCurrentMonth = planMonth === currentMonthKey;

              let statusText = 'On Track';
              let statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
              let barColor = 'bg-emerald-500';

              if (isBudget) {
                if (pct >= 100) {
                  statusText = 'Over Budget!';
                  statusBadge = 'bg-red-50 text-red-700 border-red-200';
                  barColor = 'bg-red-500';
                } else if (pct >= 85 || (isCurrentMonth && pct > meta.progressPct + 15)) {
                  statusText = 'Overpacing / Warning';
                  statusBadge = 'bg-amber-50 text-amber-700 border-amber-200';
                  barColor = 'bg-amber-500';
                } else {
                  statusText = 'On Track';
                  statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                  barColor = 'bg-emerald-500';
                }
              } else {
                if (pct >= 100) {
                  statusText = 'Achieved 🏆';
                  statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                  barColor = 'bg-emerald-500';
                } else {
                  statusText = `${pct}% Saved`;
                  statusBadge = 'bg-blue-50 text-[#0078d4] border-blue-200';
                  barColor = 'bg-[#0078d4]';
                }
              }

              return (
                <div
                  key={plan.id}
                  className="p-2.5 bg-slate-50/70 border border-slate-200 rounded-[5px] hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-semibold text-xs text-slate-800 truncate">
                        {plan.name}
                      </span>
                      <span className="text-[10px] text-slate-400 capitalize hidden sm:inline">
                        • {isBudget ? 'Monthly Budget' : 'Savings Goal'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-[3px] border ${statusBadge}`}>
                        {statusText}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {pct}%
                      </span>
                    </div>
                  </div>

                  {/* Horizontal Bar with Benchmark Indicator */}
                  <div className="relative my-1.5">
                    <div className="h-2.5 w-full bg-slate-200 rounded-[3px] overflow-hidden relative">
                      <div
                        className={`h-full ${barColor} transition-all duration-500 rounded-[2px]`}
                        style={{ width: `${displayPct}%` }}
                      />
                    </div>

                    {isBudget && (
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 -translate-x-1/2 pointer-events-none"
                        style={{ left: '90%' }}
                        title="Warning threshold line: 90%"
                      >
                        <div className="w-1.5 h-1.5 bg-red-600 rounded-full -ml-[2px] -mt-0.5 shadow-xs" />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
                    <span>
                      {isBudget ? 'Used: ' : 'Saved: '}
                      <strong className="text-slate-800 font-semibold">{formatRupiah(usedAmount)}</strong>
                    </span>
                    <span>
                      Target: <strong className="text-slate-700">{formatRupiah(targetAmount)}</strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
