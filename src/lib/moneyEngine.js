export function formatRupiah(num) {
  if (num === null || num === undefined || isNaN(num)) return 'Rp 0';
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(num);
}

export function formatCompactRupiah(num) {
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(1).replace('.0', '') + ' M';
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace('.0', '') + ' Jt';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(0) + ' rb';
  }
  return String(num);
}

export function getLocalDateString(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getMonthMetadata(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-indexed
  const totalDays = new Date(year, month + 1, 0).getDate();
  const currentDay = Math.min(date.getDate(), totalDays);
  const remainingDays = Math.max(1, totalDays - currentDay + 1);
  const progressPct = Math.round((currentDay / totalDays) * 100);

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  return {
    year,
    month: month + 1,
    monthName: monthNames[month],
    currentDay,
    totalDays,
    remainingDays,
    progressPct,
  };
}

export function calculateFinancialHealth({
  totalIncome,
  totalExpense,
  totalBudgetLimit,
  meta,
  plans = [],
  transactions = [],
}) {
  // 1. Pisahkan Pos Biaya Tetap (Kost 1x sebulan) vs Pos Operasional Harian (Makan, Jajan, Laundry)
  const operationalPlans = plans.filter(
    (p) => p.type === 'budget' && p.category_tag !== 'kost'
  );
  const operationalBudget = operationalPlans.reduce(
    (sum, p) => sum + Number(p.target_amount || 0),
    0
  );

  const operationalExpense = transactions
    .filter((t) => t.type === 'expense' && t.category !== 'kost')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  // Hitung batas aman harian anak kost (khusus makan & operasional)
  let safeDailyAllowance = 0;
  if (operationalBudget > 0) {
    const baseDaily = Math.round(operationalBudget / meta.totalDays);
    const remainingOperational = Math.max(0, operationalBudget - operationalExpense);

    if (meta.remainingDays <= 2) {
      // Jika di akhir bulan (tanggal 30-31), gunakan rata-rata harian normal agar tidak meledak
      safeDailyAllowance = baseDaily;
    } else {
      const dynamicDaily = Math.round(remainingOperational / meta.remainingDays);
      // Batasi agar tidak lebih dari 2x jatah normal
      safeDailyAllowance = Math.min(dynamicDaily, baseDaily * 2);
    }
  } else {
    // Fallback jika belum ada plan spesifik
    const baseline = totalBudgetLimit > 0 ? totalBudgetLimit : (totalIncome > 0 ? totalIncome : 3_000_000);
    safeDailyAllowance = Math.round(baseline / meta.totalDays);
  }

  // 2. Baseline umum untuk persentase rasio pengeluaran
  const baseline = totalBudgetLimit > 0 ? totalBudgetLimit : (totalIncome > 0 ? totalIncome : 3_000_000);
  const expenseRatio = baseline > 0 ? (totalExpense / baseline) * 100 : 0;

  const netCashflow = totalIncome - totalExpense;
  const savingRate = totalIncome > 0 ? Math.round((netCashflow / totalIncome) * 100) : 0;
  const currentDailyBurn = meta.currentDay > 0 ? Math.round(totalExpense / meta.currentDay) : 0;
  const remainingBudget = Math.max(0, baseline - totalExpense);

  let status = 'safe';
  let badgeText = 'SAFE';
  let color = 'emerald';
  let title = 'Financial State Healthy & Controlled';
  let message = `Cash flow is healthy! Your safe daily spend allowance is ${formatRupiah(safeDailyAllowance)}/day for the next ${meta.remainingDays} days.`;

  if (totalExpense > baseline || expenseRatio > 85 || (totalIncome > 0 && netCashflow < 0)) {
    status = 'critical';
    badgeText = 'CRITICAL';
    color = 'rose';
    title = 'Critical Alert: Spending Exceeded or Near Limit!';
    message = `Spending has reached ${Math.round(expenseRatio)}% of budget limit. Restrict non-essential expenses for the next ${meta.remainingDays} days!`;
  } else if (expenseRatio >= 65 || (currentDailyBurn > safeDailyAllowance * 1.5 && meta.currentDay <= 20)) {
    status = 'warning';
    badgeText = 'WARNING';
    color = 'amber';
    title = 'Warning: Spending Overpacing';
    message = `Spending has reached ${Math.round(expenseRatio)}% of budget. Limit daily spending to ${formatRupiah(safeDailyAllowance)}/day to stay safe until month end.`;
  }

  return {
    status,
    badgeText,
    color,
    title,
    message,
    baseline,
    expenseRatio: Math.min(100, Math.round(expenseRatio)),
    netCashflow,
    savingRate,
    currentDailyBurn,
    remainingBudget,
    safeDailyAllowance,
  };
}
