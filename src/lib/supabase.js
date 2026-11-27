import { createClient } from '@supabase/supabase-js';
import { normalizeCategory, normalizePlanTag } from './categories';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const DEFAULT_MANUAL_DRAFT_ID = '00000000-0000-0000-0000-000000000000';

// Data lama bisa masih memakai kode kategori sebelum migrasi; samakan saat dibaca.
const normTrx = (t) => t && { ...t, category: normalizeCategory(t.category, t.type) };
const normPlan = (p) => p && { ...p, category_tag: normalizePlanTag(p.category_tag) };

// ==================== TRANSACTIONS CRUD ====================
export async function getTransactions() {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('trx_date', { ascending: false })
    .order('id', { ascending: false });

  if (error) {
    console.error('Error fetching transactions:', error);
    throw error;
  }
  return (data || []).map(normTrx);
}

export async function createTransaction(trx) {
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      draft_id: DEFAULT_MANUAL_DRAFT_ID,
      type: trx.type,
      amount: Number(trx.amount),
      category: trx.category,
      description: trx.description || '-',
      trx_date: trx.trx_date,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating transaction:', error);
    throw error;
  }
  return normTrx(data);
}

export async function updateTransaction(id, updates) {
  const payload = { ...updates };
  if (payload.amount !== undefined) payload.amount = Number(payload.amount);

  const { data, error } = await supabase
    .from('transactions')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating transaction:', error);
    throw error;
  }
  return normTrx(data);
}

export async function deleteTransaction(id) {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting transaction:', error);
    throw error;
  }
  return true;
}

// ==================== FINANCIAL PLANS CRUD ====================
export async function getFinancialPlans() {
  const { data, error } = await supabase
    .from('financial_plans')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching financial plans:', error);
    throw error;
  }
  return (data || []).map(normPlan);
}

export async function createFinancialPlan(plan) {
  const { data, error } = await supabase
    .from('financial_plans')
    .insert({
      name: plan.name,
      type: plan.type,
      target_amount: Number(plan.target_amount),
      current_amount: Number(plan.current_amount || 0),
      category_tag: plan.category_tag,
      icon: plan.icon || 'wallet',
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating plan:', error);
    throw error;
  }
  return normPlan(data);
}

export async function updatePlan(id, updates) {
  const payload = { ...updates, updated_at: new Date().toISOString() };
  if (payload.target_amount !== undefined) payload.target_amount = Number(payload.target_amount);
  if (payload.current_amount !== undefined) payload.current_amount = Number(payload.current_amount);

  const { data, error } = await supabase
    .from('financial_plans')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating plan:', error);
    throw error;
  }
  return normPlan(data);
}

export async function deletePlan(id) {
  const { error } = await supabase
    .from('financial_plans')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting plan:', error);
    throw error;
  }
  return true;
}
