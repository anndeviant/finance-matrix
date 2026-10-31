import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Home,
  Utensils,
  ShoppingBag,
  Shirt,
  Car,
  Receipt,
  HeartPulse,
  Gamepad2,
  DollarSign,
  Tag,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { formatRupiah, getLocalDateString } from '../lib/moneyEngine';
import { useUI } from './UIContext';
import { useAuth } from './AuthContext';
import { FilterSelect } from '@/components/ui/dropdown-menu';

const CATEGORY_ICONS = {
  makanan: Utensils,
  kost: Home,
  keperluan_kost: ShoppingBag,
  laundry: Shirt,
  transportasi: Car,
  belanja: ShoppingBag,
  tagihan: Receipt,
  kesehatan: HeartPulse,
  hiburan: Gamepad2,
  gaji: DollarSign,
  freelance: DollarSign,
  bonus: DollarSign,
  lainnya: Tag,
};

const CATEGORIES_LIST = [
  { value: 'makanan', label: 'Food & Dining', defaultType: 'expense' },
  { value: 'kost', label: 'Rent & Electricity', defaultType: 'expense' },
  { value: 'keperluan_kost', label: 'Room Supplies', defaultType: 'expense' },
  { value: 'laundry', label: 'Laundry', defaultType: 'expense' },
  { value: 'transportasi', label: 'Transport & Fuel', defaultType: 'expense' },
  { value: 'belanja', label: 'Shopping', defaultType: 'expense' },
  { value: 'tagihan', label: 'Bills & Internet', defaultType: 'expense' },
  { value: 'kesehatan', label: 'Health & Medical', defaultType: 'expense' },
  { value: 'hiburan', label: 'Entertainment', defaultType: 'expense' },
  { value: 'gaji', label: 'Primary Salary', defaultType: 'income' },
  { value: 'freelance', label: 'Freelance & Side Gig', defaultType: 'income' },
  { value: 'bonus', label: 'Bonus & Rewards', defaultType: 'income' },
  { value: 'lainnya', label: 'Other', defaultType: 'expense' },
];

export default function TransactionsTab({
  transactions,
  onCreateTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
}) {
  const { toast, confirm } = useUI();
  const { isAdmin, setShowAuthModal } = useAuth();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all', 'expense', 'income'
  const [selectedCat, setSelectedCat] = useState('all');

  // Modal states
  const [isCreating, setIsCreating] = useState(false);
  const [editingTrx, setEditingTrx] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const todayStr = getLocalDateString();
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category: 'makanan',
    description: '',
    trx_date: todayStr,
  });


  const filtered = transactions.filter((t) => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (selectedCat !== 'all' && t.category !== selectedCat) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const descMatch = (t.description || '').toLowerCase().includes(q);
      const catMatch = (t.category || '').toLowerCase().includes(q);
      return descMatch || catMatch;
    }
    return true;
  });

  // Pagination state (20 rows per page)
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  // Reset to page 1 whenever search query or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterType, selectedCat]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filtered.length);
  const paginatedTransactions = filtered.slice(startIndex, endIndex);

  const openCreateModal = () => {
    setFormData({
      type: 'expense',
      amount: '',
      category: 'makanan',
      description: '',
      trx_date: todayStr,
    });
    setIsCreating(true);
  };

  const openEditModal = (trx) => {
    setEditingTrx(trx);
    setFormData({
      type: trx.type || 'expense',
      amount: trx.amount ? trx.amount.toString() : '',
      category: trx.category || 'makanan',
      description: trx.description || '',
      trx_date: trx.trx_date || todayStr,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || Number(formData.amount) <= 0) {
      toast.error('Invalid amount');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        type: formData.type,
        amount: Number(formData.amount),
        category: formData.category,
        description: formData.description.trim() || '-',
        trx_date: formData.trx_date,
      };

      if (isCreating) {
        await onCreateTransaction(payload);
        setIsCreating(false);
        toast.success('Added');
      } else if (editingTrx) {
        await onUpdateTransaction(editingTrx.id, payload);
        setEditingTrx(null);
        toast.success('Updated');
      }
    } catch {
      toast.error('Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, desc) => {
    const ok = await confirm({
      title: 'Delete Transaction',
      message: `Are you sure you want to delete "${desc || 'this transaction'}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (!ok) return;

    setDeletingId(id);
    try {
      await onDeleteTransaction(id);
      toast.success('Deleted');
    } catch {
      toast.error('Failed');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-3.5">
      {/* SEARCH, FILTER & ADD BUTTON */}
      <div className="bg-white border border-slate-200 rounded-[6px] p-2.5 sm:p-3 space-y-2 shadow-xs">
        {/* Row 1: Search & Add */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions (food, rent, laundry)..."
              className="w-full h-8 bg-slate-50 border border-slate-200 rounded-[4px] pl-8 pr-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0078d4] focus:bg-white"
            />
          </div>

          <button
            onClick={isAdmin ? openCreateModal : () => setShowAuthModal(true)}
            title={isAdmin ? 'Add Transaction' : 'Admin only · Click to authorize'}
            className={`h-8 flex items-center gap-1.5 px-3 rounded-[4px] text-white text-xs font-semibold shadow-xs transition-colors flex-shrink-0 ${
              isAdmin
                ? 'bg-[#0078d4] hover:bg-[#106ebe]'
                : 'bg-slate-400 hover:bg-slate-500 cursor-pointer opacity-70'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        {/* Row 2: Category Dropdown & Type Filter */}
        <div className="flex items-center justify-between gap-2">
          {/* Category Dropdown */}
          <div className="flex-1 min-w-0">
            <FilterSelect
              value={selectedCat}
              onChange={(val) => setSelectedCat(val)}
              options={[
                { value: 'all', label: 'All Categories' },
                ...CATEGORIES_LIST,
              ]}
              size="default"
              align="start"
              triggerClassName="w-full justify-between"
              contentClassName="w-full min-w-[12rem]"
            />
          </div>

          {/* Filter Type Pills */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-[4px] border border-slate-200 text-xs font-semibold h-8 flex-shrink-0">
            <button
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 rounded-[3px] transition-colors h-full text-xs flex items-center ${
                filterType === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterType('expense')}
              className={`px-2.5 py-1 rounded-[3px] transition-colors h-full text-xs flex items-center ${
                filterType === 'expense' ? 'bg-red-500 text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Expense
            </button>
            <button
              onClick={() => setFilterType('income')}
              className={`px-2.5 py-1 rounded-[3px] transition-colors h-full text-xs flex items-center ${
                filterType === 'income' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Income
            </button>
          </div>
        </div>
      </div>

      {/* TRANSACTION LIST */}
      <div className="bg-white border border-slate-200 rounded-[6px] divide-y divide-slate-100 overflow-hidden shadow-xs">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            No transactions match this search or filter.
          </div>
        ) : (
          paginatedTransactions.map((trx) => {
            const isIncome = trx.type === 'income';
            const IconComp = CATEGORY_ICONS[trx.category] || Tag;

            return (
              <div
                key={trx.id}
                className="p-3 sm:p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors group"
              >
                {/* Left: Icon & Description */}
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-2 rounded-[4px] border flex-shrink-0 ${
                      isIncome
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                        : 'bg-slate-100 border-slate-200 text-slate-600'
                    }`}
                  >
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                      {trx.description || 'No description'}
                    </div>
                    <div className="text-[11px] font-medium text-slate-600 capitalize mt-0.5">
                      {(trx.category || 'lainnya').replace('_', ' ')}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {trx.trx_date}
                    </div>
                  </div>
                </div>

                {/* Right: Amount & Action buttons */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="text-right">
                    <div
                      className={`text-xs sm:text-sm font-bold tracking-tight ${
                        isIncome ? 'text-emerald-600' : 'text-slate-900'
                      }`}
                    >
                      {isIncome ? '+' : '-'} {formatRupiah(Number(trx.amount))}
                    </div>
                    <span
                      className={`inline-block text-[10px] font-medium px-1.5 py-0.2 rounded-[2px] mt-0.5 ${
                        isIncome ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {isIncome ? 'Income' : 'Expense'}
                    </span>
                  </div>

                  {/* Actions: Edit & Delete */}
                  <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                    <button
                      onClick={isAdmin ? () => openEditModal(trx) : () => setShowAuthModal(true)}
                      title={isAdmin ? 'Edit Transaction' : 'Admin only · Click to authorize'}
                      className={`p-1 rounded-[3px] transition-colors ${
                        isAdmin
                          ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                          : 'text-slate-300 hover:text-slate-500 cursor-pointer'
                      }`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={isAdmin ? () => handleDelete(trx.id, trx.description) : () => setShowAuthModal(true)}
                      disabled={isAdmin && deletingId === trx.id}
                      title={isAdmin ? 'Delete Transaction' : 'Admin only · Click to authorize'}
                      className={`p-1 rounded-[3px] transition-colors ${
                        isAdmin
                          ? 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                          : 'text-slate-300 hover:text-red-400 cursor-pointer'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* PAGINATION BAR */}
      {filtered.length > pageSize && (
        <div className="bg-white border border-slate-200 rounded-[6px] px-3.5 py-2 flex items-center justify-between gap-3 shadow-xs text-xs text-slate-600">
          <div className="text-[11px] text-slate-500">
            Showing <span className="font-semibold text-slate-800">{startIndex + 1}</span>-
            <span className="font-semibold text-slate-800">{endIndex}</span> of{' '}
            <span className="font-semibold text-slate-800">{filtered.length}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={validPage <= 1}
              className="p-1 rounded-[4px] border border-slate-200 hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-white text-slate-600 transition-colors"
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <span className="text-[11px] font-medium px-1.5 text-slate-700">
              Page <span className="font-bold text-slate-900">{validPage}</span> of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={validPage >= totalPages}
              className="p-1 rounded-[4px] border border-slate-200 hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-white text-slate-600 transition-colors"
              title="Next Page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* MODAL CREATE / EDIT TRANSACTION */}
      {(isCreating || editingTrx) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => {
            setIsCreating(false);
            setEditingTrx(null);
          }}
        >
          <div
            className="bg-white border border-slate-200 rounded-[6px] w-full max-w-md p-5 shadow-xl relative animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-semibold text-slate-900 text-sm">
                {isCreating ? 'Add Transaction' : 'Edit Transaction'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setEditingTrx(null);
                }}
                className="p-1.5 -mr-1 rounded-[6px] text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Type Switcher */}
              <div>
                <label className="text-xs text-slate-600 font-medium block mb-1">Transaction Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'expense' })}
                    className={`py-1.5 px-3 rounded-[4px] text-xs font-semibold border transition-colors ${
                      formData.type === 'expense'
                        ? 'bg-red-50 text-red-700 border-red-300'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'income' })}
                    className={`py-1.5 px-3 rounded-[4px] text-xs font-semibold border transition-colors ${
                      formData.type === 'income'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Income
                  </button>
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="text-xs text-slate-600 font-medium block mb-1">
                  Amount (Rupiah)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full h-8 bg-white border border-slate-300 rounded-[4px] px-2.5 text-slate-900 text-xs focus:outline-none focus:border-[#0078d4]"
                  placeholder="e.g., 25000"
                />
              </div>

              {/* Category */}
              <div>
                <label className="text-xs text-slate-600 font-medium block mb-1">Category</label>
                <FilterSelect
                  value={formData.category}
                  onChange={(val) => setFormData({ ...formData, category: val })}
                  options={CATEGORIES_LIST.map((cat) => ({
                    value: cat.value,
                    label: `${cat.label} (${cat.value})`,
                  }))}
                  size="default"
                  align="start"
                  triggerClassName="w-full justify-between"
                  contentClassName="w-full min-w-[12rem]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-xs text-slate-600 font-medium block mb-1">Description / Notes</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full h-8 bg-white border border-slate-300 rounded-[4px] px-2.5 text-slate-900 text-xs focus:outline-none focus:border-[#0078d4]"
                  placeholder="e.g., Nasi padang + es teh"
                />
              </div>

              {/* Date */}
              <div>
                <label className="text-xs text-slate-600 font-medium block mb-1">Transaction Date</label>
                <input
                  type="date"
                  required
                  value={formData.trx_date}
                  onChange={(e) => setFormData({ ...formData, trx_date: e.target.value })}
                  className="w-full h-8 bg-white border border-slate-300 rounded-[4px] px-2 text-slate-900 text-xs focus:outline-none focus:border-[#0078d4]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingTrx(null);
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
                  {submitting ? 'Saving...' : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
