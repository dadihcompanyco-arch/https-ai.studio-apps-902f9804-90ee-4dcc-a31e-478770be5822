import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Lock, ShieldAlert, X, Check } from "lucide-react";

interface PasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PasswordModal({ isOpen, onClose, onSuccess }: PasswordModalProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "asd@123#") {
      setSuccess(true);
      setError(false);
      setTimeout(() => {
        onSuccess();
        setPassword("");
        setSuccess(false);
        onClose();
      }, 1000);
    } else {
      setError(true);
      setSuccess(false);
      // Reset error after 2 seconds
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 font-sans"
            dir="rtl"
          >
            {/* Header */}
            <div className="bg-slate-950 p-5 text-white relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-800 rounded-lg text-emerald-400">
                  <Lock size={18} />
                </div>
                <div>
                  <h3 className="font-semibold text-base">صلاحيات التعديل</h3>
                  <p className="text-xs text-slate-400">مطلوب كلمة المرور الموحدة</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-full transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600 block">
                  أدخل كلمة المرور الموحدة للاستمرار:
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border text-center font-mono text-lg tracking-widest focus:outline-none transition-all ${
                    error
                      ? "border-rose-400 bg-rose-50 text-rose-900 focus:ring-rose-200"
                      : success
                      ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 focus:border-slate-800 focus:ring-2 focus:ring-slate-100"
                  }`}
                  disabled={success}
                  autoFocus
                />
              </div>

              {/* Status Feedbacks */}
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="flex items-center gap-2 text-rose-600 text-xs bg-rose-50 p-2.5 rounded-lg border border-rose-100"
                  >
                    <ShieldAlert size={14} className="shrink-0" />
                    <span>كلمة المرور غير صحيحة! يرجى المحاولة مرة أخرى.</span>
                  </motion.div>
                )}
                {success && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="flex items-center gap-2 text-emerald-600 text-xs bg-emerald-50 p-2.5 rounded-lg border border-emerald-100"
                  >
                    <Check size={14} className="shrink-0" />
                    <span>تم التحقق بنجاح! جاري التمكين...</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Actions */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={success || !password}
                  className="flex-1 bg-slate-950 text-white font-medium py-3 rounded-xl hover:bg-slate-900 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {success ? "جاري التمكين..." : "تأكيد الهوية"}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm transition-colors"
                >
                  إلغاء
                </button>
              </div>

              <div className="text-center">
                <span className="text-[10px] text-slate-400">
                  تلميح: كلمة المرور الموحدة موجودة في ملف الحسابات الاهلي.
                </span>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
