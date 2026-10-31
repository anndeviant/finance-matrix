import React, { useState, useMemo } from 'react';
import {
  Home,
  Utensils,
  ShoppingBag,
  Shield,
  Sparkles,
  Wallet,
  Edit2,
  Trash2,
  Plus,
  Check,
  X,
  Target,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { formatRupiah } from '../lib/moneyEngine';
import { useUI } from './UIContext';
import { useAuth } from './AuthContext';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const ICON_MAP = {
  home: Home,
  utensils: Utensils,
  'shopping-bag': ShoppingBag,
  shield: Shield,
  sparkles: Sparkles,
  wallet: Wallet,
};

const CATEGORY_TAGS = [
  { value: 'makanan', label: 'Food & Dining' },
  { value: 'kost', label: 'Rent & Electricity' },
  { value: 'keperluan_kost', label: 'Room Supplies' },
  { value: 'laundry', label: 'Laundry' },
  { value: 'transportasi', label: 'Transport & Fuel' },
  { value: 'belanja', label: 'Shopping' },
  { value: 'tagihan', label: 'Bills & Internet' },
  { value: 'kesehatan', label: 'Health & Medical' },
  { value: 'hiburan', label: 'Entertainment' },
  { value: 'tabungan_darurat', label: 'Emergency Fund' },
  { value: 'investasi', label: 'Investment & Savings' },
  { value: 'lainnya', label: 'Other' },
];

export default function PlansTab({
  plans,
  transactions,
  onCreatePlan,
  onUpdatePlan,
  onDeletePlan,
}) {
  const { toast, confirm } = useUI();
  const { isAdmin, setShowAuthModal } = useAuth();
  const [editingPlan, setEditingPlan] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);

  // Ekstrak daftar bulan dari transaksi
  const availableMonths = useMemo(() => {
    const set = new Set();
    set.add(currentMonthKey);
    transactions.forEach((t) => {
      if (t.trx_date && t.trx_date.length >= 7) {
        set.add(t.trx_date.slice(0, 7));
      }
    });
    return Array.from(set).sort().reverse();
  }, [transactions, currentMonthKey]);

  const formatMonthLabel = (mKey) => {
    const [y, m] = mKey.split('-');
    const mIdx = parseInt(m, 10) - 1;
    return `${MONTH_NAMES[mIdx] || m} ${y}`;
  };

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    type: 'budget',
    target_amount: '',
    current_amount: '0',
    category_tag: 'makanan',
    icon: 'wallet',
  });

  // Calculate actual spent per category for 'budget' based on selectedMonth
  const expenseByCategory = useMemo(() => {
    const map = {};
    transactions
      .filter((t) => t.type === 'expense' && (t.trx_date || '').startsWith(selectedMonth))
      .forEach((t) => {
        const cat = t.category || 'lainnya';
        map[cat] = (map[cat] || 0) + Number(t.amount);
      });
    return map;
  }, [transactions, selectedMonth]);

  const getActualSpentForPlan = (plan) => {
    if (plan.category_tag === 'kost') return expenseByCategory['kost'] || 0;
    if (plan.category_tag === 'makanan') return expenseByCategory['makanan'] || 0;
    if (plan.category_tag === 'keperluan_kost') {
      return (expenseByCategory['keperluan_kost'] || 0) + (expenseByCategory['laundry'] || 0);
    }
    return expenseByCategory[plan.category_tag] || 0;
  };

  const openCreateModal = () => {
    setFormData({
      name: '',
      type: 'budget',
      target_amount: '',
      current_amount: '0',
      category_tag: 'makanan',
      icon: 'wallet',
    });
    setIsCreating(true);
  };

  const openEditModal = (plan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      type: plan.type,
      target_amount: plan.target_amount.toString(),
      current_amount: plan.current_amount ? plan.current_amount.toString() : '0',
      category_tag: plan.category_tag || 'lainnya',
      icon: plan.icon || 'wallet',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.target_amount) {
      toast.error('Plan name and target amount are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        type: formData.type,
        target_amount: Number(formData.target_amount),
        current_amount: Number(formData.current_amount || 0),
        category_tag: formData.category_tag,
        icon: formData.icon,
      };

      if (isCreating) {
        await onCreatePlan(payload);
        setIsCreating(false);
        toast.success('Plan created successfully!');
      } else if (editingPlan) {
        await onUpdatePlan(editingPlan.id, payload);
        setEditingPlan(null);
        toast.success('Plan updated successfully!');
      }
    } catch (err) {
      toast.error('Failed to save plan: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    const ok = await confirm({
      title: 'Delete Financial Plan',
      message: `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (!ok) return;

    setDeletingId(id);
    try {
      await onDeletePlan(id);
      toast.success('Plan deleted successfully!');
    } catch (err) {
      toast.error('Failed to delete plan: ' + err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* HEADER BANNER WITH ACTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 bg-white border border-slate-200 rounded-[6px] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-[6px] bg-blue-50 text-[#0078d4] flex-shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 text-sm sm:text-base">Financial Plans & Budgets</h3>
            <p className="text-xs text-slate-500">Manage monthly budget caps and future savings goals</p>
          </div>
        </div>

        {/* Action Toolbar: month filter right next to Add Plan (aligned to right) */}
        <div className="w-full sm:w-auto flex items-center justify-end gap-2 pt-2.5 sm:pt-0 border-t border-slate-100 sm:border-0">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-[4px] px-2 py-1 h-8">
            <Calendar className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={isAdmin ? openCreateModal : () => setShowAuthModal(true)}
            title={isAdmin ? 'Add New Plan' : 'Admin only · Click to authorize'}
            className={`h-8 flex items-center justify-center gap-1.5 px-3 rounded-[4px] text-white text-xs font-semibold shadow-xs transition-colors flex-shrink-0 ${
              isAdmin
                ? 'bg-[#0078d4] hover:bg-[#106ebe]'
                : 'bg-slate-400 hover:bg-slate-500 cursor-pointer opacity-70'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Plan</span>
          </button>
        </div>
      </div>

      {/* PLAN CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {plans.map((plan) => {
          const IconComp = ICON_MAP[plan.icon] || Wallet;
          const isBudget = plan.type === 'budget';

          const usedAmount = isBudget ? getActualSpentForPlan(plan) : Number(plan.current_amount || 0);
          const targetAmount = Number(plan.target_amount);
          const pct = targetAmount > 0 ? Math.round((usedAmount / targetAmount) * 100) : 0;
          const displayPct = Math.min(100, pct);
          const sisa = Math.max(0, targetAmount - usedAmount);

          // Status Badge logic
          let badgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
          let badgeText = 'On Track';
          let progressColor = 'bg-emerald-500';

          if (isBudget) {
            if (pct >= 100) {
              badgeClass = 'bg-red-50 text-red-700 border-red-200';
              badgeText = 'Over Limit';
              progressColor = 'bg-red-500';
            } else if (pct >= 80) {
              badgeClass = 'bg-amber-50 text-amber-700 border-amber-200';
              badgeText = 'Warning';
              progressColor = 'bg-amber-500';
            } else {
              badgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
              badgeText = 'On Track';
              progressColor = 'bg-emerald-500';
            }
          } else {
            if (pct >= 100) {
              badgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
              badgeText = 'Achieved 🏆';
              progressColor = 'bg-emerald-500';
            } else {
              badgeClass = 'bg-blue-50 text-[#0078d4] border-blue-200';
              badgeText = `${pct}% Saved`;
              progressColor = 'bg-[#0078d4]';
            }
          }

          return (
            <div
              key={plan.id}
              className="bg-white border border-slate-200 rounded-[6px] p-4 shadow-xs hover:border-slate-300 transition-all relative"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`p-2 rounded-[4px] border ${
                      isBudget
                        ? 'bg-blue-50 border-blue-100 text-[#0078d4]'
                        : 'bg-emerald-50 border-emerald-100 text-emerald-600'
                    }`}
                  >
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm tracking-tight">{plan.name}</h4>
                    <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                      {isBudget ? 'Monthly Budget Cap' : 'Savings Goal'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] px-2 py-0.5 rounded-[4px] font-semibold border ${badgeClass}`}>
                    {badgeText}
                  </span>

                  <button
                    onClick={isAdmin ? () => openEditModal(plan) : () => setShowAuthModal(true)}
                    title={isAdmin ? 'Edit Plan' : 'Admin only · Click to authorize'}
                    className={`p-1 rounded-[4px] transition-colors ${
                      isAdmin
                        ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                        : 'text-slate-300 hover:text-slate-500 cursor-pointer'
                    }`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={isAdmin ? () => handleDelete(plan.id, plan.name) : () => setShowAuthModal(true)}
                    disabled={isAdmin && deletingId === plan.id}
                    title={isAdmin ? 'Delete Plan' : 'Admin only · Click to authorize'}
                    className={`p-1 rounded-[4px] transition-colors ${
                      isAdmin
                        ? 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                        : 'text-slate-300 hover:text-red-400 cursor-pointer'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Progress & Amounts */}
              <div className="space-y-1.5 mt-3">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-500">
                    {isBudget ? 'Used: ' : 'Saved: '}
                    <strong className="text-slate-900 font-bold">{formatRupiah(usedAmount)}</strong>
                  </span>
                  <span className="text-slate-500">
                    Target: <span className="font-semibold text-slate-700">{formatRupiah(targetAmount)}</span>
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-2 w-full bg-slate-100 rounded-[3px] overflow-hidden">
                  <div
                    className={`h-full ${progressColor} transition-all duration-500 rounded-[3px]`}
                    style={{ width: `${displayPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                  <span>Progress: {pct}%</span>
                  <span>{isBudget ? `Remaining: ${formatRupiah(sisa)}` : `Remaining: ${formatRupiah(sisa)}`}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL CREATE / EDIT PLAN */}
      {(isCreating || editingPlan) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-[6px] w-full max-w-md p-5 shadow-xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-semibold text-slate-900 text-sm">
                {isCreating ? 'Add New Plan' : 'Edit Financial Plan'}
              </h3>
              <button
                onClick={() => {
                  setIsCreating(false);
                  setEditingPlan(null);
                }}
                className="p-1 rounded-[4px] text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs text-slate-600 font-medium block mb-1">Plan Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-8 bg-white border border-slate-300 rounded-[4px] px-2.5 text-slate-900 text-xs focus:outline-none focus:border-[#0078d4]"
                  placeholder="e.g. Monthly Groceries / Laptop Savings"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs text-slate-600 font-medium block mb-1">Plan Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full h-8 bg-white border border-slate-300 rounded-[4px] px-2 text-slate-900 text-xs focus:outline-none focus:border-[#0078d4]"
                  >
                    <option value="budget">Monthly Budget Cap</option>
                    <option value="goal">Savings Goal</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-600 font-medium block mb-1">Associated Category</label>
                  <select
                    value={formData.category_tag}
                    onChange={(e) => setFormData({ ...formData, category_tag: e.target.value })}
                    className="w-full h-8 bg-white border border-slate-300 rounded-[4px] px-2 text-slate-900 text-xs focus:outline-none focus:border-[#0078d4]"
                  >
                    {CATEGORY_TAGS.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-600 font-medium block mb-1">
                  Target Amount (Rupiah)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1000"
                  value={formData.target_amount}
                  onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })}
                  className="w-full h-8 bg-white border border-slate-300 rounded-[4px] px-2.5 text-slate-900 text-xs focus:outline-none focus:border-[#0078d4]"
                  placeholder="e.g. 1500000"
                />
              </div>

              {formData.type === 'goal' && (
                <div>
                  <label className="text-xs text-slate-600 font-medium block mb-1">
                    Current Amount Saved (Rupiah)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={formData.current_amount}
                    onChange={(e) => setFormData({ ...formData, current_amount: e.target.value })}
                    className="w-full h-8 bg-white border border-slate-300 rounded-[4px] px-2.5 text-slate-900 text-xs focus:outline-none focus:border-[#0078d4]"
                    placeholder="e.g. 500000"
                  />
                </div>
              )}

              <div>
                <label className="text-xs text-slate-600 font-medium block mb-1">Icon</label>
                <div className="grid grid-cols-6 gap-2">
                  {Object.keys(ICON_MAP).map((iconKey) => {
                    const Comp = ICON_MAP[iconKey];
                    const isSelected = formData.icon === iconKey;
                    return (
                      <button
                        type="button"
                        key={iconKey}
                        onClick={() => setFormData({ ...formData, icon: iconKey })}
                        className={`p-2 rounded-[4px] border flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-blue-50 border-[#0078d4] text-[#0078d4]'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <Comp className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingPlan(null);
                  }}
                  className="px-3 py-1.5 rounded-[4px] text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-3.5 py-1.5 rounded-[4px] text-xs font-semibold bg-[#0078d4] hover:bg-[#106ebe] text-white transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  {submitting ? 'Saving...' : 'Save Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
