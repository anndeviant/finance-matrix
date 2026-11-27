import {
  Utensils,
  Home,
  Car,
  ShoppingBag,
  Receipt,
  HeartPulse,
  Tag,
  Wallet,
  Coins,
} from 'lucide-react';

// Satu-satunya sumber kategori untuk dashboard.
// Harus sama dengan telegram-finance-bot/src/categories.js dan constraint di Supabase.
export const CATEGORIES = [
  { value: 'makanan', label: 'Food & Drinks', type: 'expense', color: '#f59e0b', icon: Utensils },
  { value: 'kost', label: 'Rent & Utilities', type: 'expense', color: '#0078d4', icon: Home },
  { value: 'transportasi', label: 'Transport', type: 'expense', color: '#2563eb', icon: Car },
  { value: 'kebutuhan', label: 'Needs & Supplies', type: 'expense', color: '#0891b2', icon: ShoppingBag },
  { value: 'tagihan', label: 'Bills & Subscriptions', type: 'expense', color: '#059669', icon: Receipt },
  { value: 'kesehatan', label: 'Health & Self-care', type: 'expense', color: '#dc2626', icon: HeartPulse },
  { value: 'lainnya', label: 'Other', type: 'expense', color: '#64748b', icon: Tag },
  { value: 'gaji', label: 'Salary', type: 'income', color: '#16a34a', icon: Wallet },
  { value: 'lainnya_masuk', label: 'Other Income', type: 'income', color: '#0d9488', icon: Coins },
];

export const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c.type === 'expense');
export const INCOME_CATEGORIES = CATEGORIES.filter((c) => c.type === 'income');

const BY_VALUE = Object.fromEntries(CATEGORIES.map((c) => [c.value, c]));

// Kode kategori lama -> kode baru (sebelum migrasi migration_categories_v2.sql).
const LEGACY = {
  keperluan_kost: 'kebutuhan',
  laundry: 'kebutuhan',
  belanja: 'kebutuhan',
  hiburan: 'lainnya',
  pendidikan: 'lainnya',
  freelance: 'lainnya_masuk',
  bonus: 'lainnya_masuk',
};

export function normalizeCategory(value, type) {
  const v = LEGACY[value] ?? value;
  if (BY_VALUE[v]?.type === type) return v;
  return type === 'income' ? 'lainnya_masuk' : 'lainnya';
}

export const getCategory = (value) => BY_VALUE[value] ?? BY_VALUE.lainnya;
export const categoriesForType = (type) => (type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES);

// Tag untuk plan tipe "goal" (bukan kategori transaksi).
export const GOAL_TAGS = [
  { value: 'darurat', label: 'Emergency Fund' },
  { value: 'tabungan', label: 'Savings Goal' },
  { value: 'investasi', label: 'Investment' },
];

const PLAN_TAG_LEGACY = { keperluan_kost: 'kebutuhan', laundry: 'kebutuhan', belanja: 'kebutuhan', tabungan_darurat: 'darurat' };
export const normalizePlanTag = (tag) => PLAN_TAG_LEGACY[tag] ?? tag;
