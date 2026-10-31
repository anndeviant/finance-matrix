import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import TabNavigation from './components/TabNavigation';
import OverviewTab from './components/OverviewTab';
import PlansTab from './components/PlansTab';
import TransactionsTab from './components/TransactionsTab';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getFinancialPlans,
  createFinancialPlan,
  updatePlan,
  deletePlan,
} from './lib/supabase';
import { getMonthMetadata, calculateFinancialHealth } from './lib/moneyEngine';
import { AlertCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [transactions, setTransactions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const meta = useMemo(() => getMonthMetadata(), []);

  // Filter transaksi bulan berjalan (YYYY-MM)
  const currentMonthPrefix = useMemo(() => {
    const m = String(meta.month).padStart(2, '0');
    return `${meta.year}-${m}`;
  }, [meta]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [trxData, planData] = await Promise.all([
        getTransactions(),
        getFinancialPlans(),
      ]);
      setTransactions(trxData);
      setPlans(planData);
    } catch (err) {
      setError(err.message || 'Failed to load data from Supabase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ==================== TRANSACTION CRUD HANDLERS ====================
  const handleCreateTransaction = async (newTrx) => {
    const created = await createTransaction(newTrx);
    setTransactions((prev) => [created, ...prev]);
  };

  const handleUpdateTransaction = async (id, updates) => {
    const updated = await updateTransaction(id, updates);
    setTransactions((prev) => prev.map((t) => (t.id === id ? updated : t)));
  };

  const handleDeleteTransaction = async (id) => {
    await deleteTransaction(id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  // ==================== PLAN CRUD HANDLERS ====================
  const handleCreatePlan = async (newPlan) => {
    const created = await createFinancialPlan(newPlan);
    setPlans((prev) => [...prev, created]);
  };

  const handleUpdatePlan = async (id, updates) => {
    const updated = await updatePlan(id, updates);
    setPlans((prev) => prev.map((p) => (p.id === id ? updated : p)));
  };

  const handleDeletePlan = async (id) => {
    await deletePlan(id);
    setPlans((prev) => prev.filter((p) => p.id !== id));
  };

  // Kalkulasi statistik bulan berjalan
  const currentMonthTransactions = useMemo(() => {
    return transactions.filter((t) => (t.trx_date || '').startsWith(currentMonthPrefix));
  }, [transactions, currentMonthPrefix]);

  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    currentMonthTransactions.forEach((t) => {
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

    return {
      totalIncome,
      totalExpense,
      incomeCount,
      expenseCount,
      netSavings,
    };
  }, [currentMonthTransactions]);

  // Total budget dari semua plan bertipe 'budget'
  const totalBudgetLimit = useMemo(() => {
    return plans
      .filter((p) => p.type === 'budget')
      .reduce((sum, p) => sum + Number(p.target_amount || 0), 0);
  }, [plans]);

  // Hitung Health Indicator
  const health = useMemo(() => {
    return calculateFinancialHealth({
      totalIncome: stats.totalIncome,
      totalExpense: stats.totalExpense,
      totalBudgetLimit,
      meta,
      plans,
      transactions: currentMonthTransactions,
    });
  }, [stats, totalBudgetLimit, meta, plans, currentMonthTransactions]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans pb-10">
      {/* HEADER */}
      <Header
        meta={meta}
        health={health}
        onRefresh={loadData}
        loading={loading}
      />

      {/* MAIN CONTAINER */}
      <main className="max-w-5xl w-full mx-auto px-3 sm:px-4 py-4 space-y-4 flex-1">
        {/* Error notification */}
        {error && (
          <div className="p-3.5 rounded-[6px] bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
            <span>Error: {error}</span>
          </div>
        )}

        {/* TABS SWITCHER */}
        <TabNavigation
          activeTab={activeTab}
          onTabChange={setActiveTab}
          transactionsCount={transactions.length}
          plansCount={plans.length}
        />

        {/* TAB CONTENTS */}
        {loading && transactions.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400 gap-2.5">
            <div className="w-6 h-6 border-2 border-[#0078d4] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs">Syncing data with Supabase...</span>
          </div>
        ) : (
          <div>
            {activeTab === 'overview' && (
              <OverviewTab
                allTransactions={transactions}
                plans={plans}
                meta={meta}
              />
            )}

            {activeTab === 'plans' && (
              <PlansTab
                plans={plans}
                transactions={transactions}
                onCreatePlan={handleCreatePlan}
                onUpdatePlan={handleUpdatePlan}
                onDeletePlan={handleDeletePlan}
              />
            )}

            {activeTab === 'transactions' && (
              <TransactionsTab
                transactions={transactions}
                onCreateTransaction={handleCreateTransaction}
                onUpdateTransaction={handleUpdateTransaction}
                onDeleteTransaction={handleDeleteTransaction}
              />
            )}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-slate-200 pt-6 pb-2 text-center text-slate-400 text-xs">
        <p>AnnDeVinance Agent • Personal Financial Dashboard</p>
      </footer>
    </div>
  );
}
