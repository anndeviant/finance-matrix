import React, { createContext, useContext, useState } from 'react';
import { Shield, ShieldCheck, Lock, Unlock, KeyRound, X } from 'lucide-react';
import { useUI } from './UIContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Default is 'user' (false = read-only mode)
  const [isAdmin, setIsAdmin] = useState(() => {
    return (
      localStorage.getItem('anndevinance_role') === 'admin' ||
      localStorage.getItem('devi_finance_role') === 'admin'
    );
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [inputPassword, setInputPassword] = useState('');
  const { toast } = useUI();

  const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123';

  const handleLogin = (e) => {
    e.preventDefault();
    if (inputPassword === adminPassword) {
      setIsAdmin(true);
      localStorage.setItem('anndevinance_role', 'admin');
      setShowAuthModal(false);
      setInputPassword('');
      toast.success('Admin Unlocked');
    } else {
      toast.error('Failed');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    localStorage.removeItem('anndevinance_role');
    localStorage.removeItem('devi_finance_role');
    setShowAuthModal(false);
    toast.info('User Mode');
  };

  return (
    <AuthContext.Provider value={{ isAdmin, setIsAdmin, setShowAuthModal }}>
      {children}

      {/* Floating Role Badge in Bottom Right */}
      <div className="fixed bottom-5 right-5 z-40">
        <button
          onClick={() => setShowAuthModal(true)}
          className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg border transition-all duration-200 hover:scale-105 active:scale-95 ${
            isAdmin
              ? 'bg-[#0078d4] text-white border-blue-400 ring-2 ring-blue-200'
              : 'bg-white text-slate-500 border-slate-300 hover:text-slate-800 hover:border-slate-400'
          }`}
          title={isAdmin ? 'Admin Mode (Active) · Click to lock' : 'User Mode (Read-Only) · Click to unlock'}
        >
          {isAdmin ? (
            <ShieldCheck className="w-5 h-5 text-white" />
          ) : (
            <Shield className="w-5 h-5 text-slate-500" />
          )}
        </button>
      </div>

      {/* Auth Modal (Shadcn Style) */}
      {showAuthModal && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => {
            setShowAuthModal(false);
            setInputPassword('');
          }}
        >
          <div
            className="bg-white border border-slate-200 rounded-[8px] max-w-xs w-full p-5 shadow-2xl relative animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div
                  className={`p-1.5 rounded-full ${
                    isAdmin ? 'bg-blue-50 text-[#0078d4]' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isAdmin ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                <h3 className="font-semibold text-slate-900 text-sm">
                  {isAdmin ? 'Admin Mode Active' : 'Admin Authorization'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  setInputPassword('');
                }}
                className="p-1.5 -mr-1 rounded-[6px] text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isAdmin ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 leading-relaxed">
                  You are currently authenticated as <strong>Admin</strong>. Full Create, Edit, and Delete actions are enabled.
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2 px-3 rounded-[4px] bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Lock (Switch to User Mode)</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-3">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Enter your admin password to unlock create, update, and delete capabilities.
                </p>
                <div>
                  <input
                    type="password"
                    required
                    autoFocus
                    value={inputPassword}
                    onChange={(e) => setInputPassword(e.target.value)}
                    placeholder="Enter password..."
                    className="w-full h-8 bg-slate-50 border border-slate-300 rounded-[4px] px-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#0078d4] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-8 rounded-[4px] bg-[#0078d4] hover:bg-[#106ebe] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Unlock Admin</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
