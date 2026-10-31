import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle2, AlertCircle, Info, X, Trash2, AlertTriangle } from 'lucide-react';

const UIContext = createContext(null);

export function UIProvider({ children }) {
  // Toast state
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, message, duration = 2200) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 7);
    setToasts((prev) => [...prev, { id, type, message }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useRef({
    success: (msg, dur) => addToast('success', msg, dur),
    error: (msg, dur) => addToast('error', msg, dur),
    info: (msg, dur) => addToast('info', msg, dur),
  }).current;

  // Confirm Dialog state
  const [confirmDialog, setConfirmDialog] = useState(null);

  const confirm = useCallback(({
    title = 'Are you sure?',
    message = 'This action cannot be undone.',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger',
  }) => {
    return new Promise((resolve) => {
      setConfirmDialog({
        title,
        message,
        confirmText,
        cancelText,
        variant,
        onConfirm: () => {
          setConfirmDialog(null);
          resolve(true);
        },
        onCancel: () => {
          setConfirmDialog(null);
          resolve(false);
        },
      });
    });
  }, []);

  return (
    <UIContext.Provider value={{ toast, confirm }}>
      {children}

      {/* TOAST CONTAINER (Compact pill floating at top center on mobile, top right on desktop) */}
      <div className="fixed top-3 left-1/2 -translate-x-1/2 sm:left-auto sm:right-4 sm:translate-x-0 z-[9999] flex flex-col items-center sm:items-end gap-1.5 pointer-events-none max-w-[90vw]">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-full border shadow-md bg-white text-xs font-semibold whitespace-nowrap transition-all transform animate-in fade-in slide-in-from-top-2 duration-150 ${
              t.type === 'success'
                ? 'border-emerald-200 text-emerald-800'
                : t.type === 'error'
                ? 'border-red-200 text-red-800'
                : 'border-slate-200 text-slate-800'
            }`}
          >
            {t.type === 'success' && (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            )}
            {t.type === 'error' && (
              <AlertCircle className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
            )}
            {t.type === 'info' && (
              <Info className="w-3.5 h-3.5 text-[#0078d4] flex-shrink-0" />
            )}

            <span className="text-xs font-medium">{t.message}</span>

            <button
              onClick={() => removeToast(t.id)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded-full transition-colors ml-0.5 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {/* CONFIRMATION DIALOG MODAL (Shadcn style) */}
      {confirmDialog && (
        <div
          className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={confirmDialog.onCancel}
        >
          <div
            className="bg-white border border-slate-200 rounded-[8px] max-w-sm w-full p-5 shadow-2xl relative animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={confirmDialog.onCancel}
              className="absolute top-3 right-3 p-1.5 rounded-[6px] text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-3 pr-6">
              <div
                className={`p-2 rounded-full flex-shrink-0 ${
                  confirmDialog.variant === 'danger'
                    ? 'bg-red-50 text-red-600'
                    : 'bg-blue-50 text-[#0078d4]'
                }`}
              >
                {confirmDialog.variant === 'danger' ? (
                  <Trash2 className="w-4 h-4" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-900 text-sm">
                  {confirmDialog.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {confirmDialog.message}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 mt-5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={confirmDialog.onCancel}
                className="px-3 py-1.5 rounded-[4px] border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                {confirmDialog.cancelText}
              </button>
              <button
                type="button"
                onClick={confirmDialog.onConfirm}
                className={`px-3.5 py-1.5 rounded-[4px] text-xs font-semibold text-white shadow-xs transition-colors ${
                  confirmDialog.variant === 'danger'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#0078d4] hover:bg-[#106ebe]'
                }`}
              >
                {confirmDialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </UIContext.Provider>
  );
}

export function useUI() {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
}
