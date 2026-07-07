import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  PlusCircle, User, Hash, MapPin, Key, Layers, 
  DollarSign, ShieldCheck, AlertTriangle, CheckCircle, ArrowLeft, Info 
} from "lucide-react";
import { AccountRecord, AccountStatus, CITIES } from "../types";

interface AddAccountTabProps {
  existingRecords: AccountRecord[];
  onAddRecord: (record: Omit<AccountRecord, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  onBackToList: () => void;
}

export default function AddAccountTab({ 
  existingRecords, 
  onAddRecord, 
  onBackToList 
}: AddAccountTabProps) {
  const [clientName, setClientName] = useState("");
  const [amount, setAmount] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [status, setStatus] = useState<AccountStatus>("شغال");
  const [customStatus, setCustomStatus] = useState("");
  
  // Supplementary fields for comprehensive tracking
  const [accountOwner, setAccountOwner] = useState("");
  const [depositor, setDepositor] = useState("");
  const [city, setCity] = useState("جده");
  const [customCity, setCustomCity] = useState("");
  const [password, setPassword] = useState("asd@123#"); // Default unified password
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Real-time duplicate validation states
  const [isDuplicateOrder, setIsDuplicateOrder] = useState(false);
  const [isDuplicateClient, setIsDuplicateClient] = useState(false);
  const [matchingRecord, setMatchingRecord] = useState<AccountRecord | null>(null);

  // Validate duplicate Order Number / AnyDesk
  useEffect(() => {
    if (!orderNumber.trim()) {
      setIsDuplicateOrder(false);
      return;
    }

    const cleanOrder = orderNumber.replace(/\s/g, "");
    const duplicate = existingRecords.find(r => 
      r.orderNumber.replace(/\s/g, "") === cleanOrder
    );

    if (duplicate) {
      setIsDuplicateOrder(true);
      setMatchingRecord(duplicate);
    } else {
      setIsDuplicateOrder(false);
      if (!isDuplicateClient) setMatchingRecord(null);
    }
  }, [orderNumber, existingRecords]);

  // Validate duplicate Client Name
  useEffect(() => {
    if (!clientName.trim()) {
      setIsDuplicateClient(false);
      return;
    }

    const duplicate = existingRecords.find(r => 
      r.clientName.trim().toLowerCase() === clientName.trim().toLowerCase()
    );

    if (duplicate) {
      setIsDuplicateClient(true);
      setMatchingRecord(duplicate);
    } else {
      setIsDuplicateClient(false);
      if (!isDuplicateOrder) setMatchingRecord(null);
    }
  }, [clientName, existingRecords]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDuplicateOrder || isDuplicateClient) return;
    if (!clientName.trim() || !orderNumber.trim()) return;

    setIsSubmitting(true);
    try {
      const finalStatus = status === "custom" ? customStatus.trim() : status;
      const finalCity = city === "أخرى" ? customCity.trim() : city;

      await onAddRecord({
        clientName: clientName.trim(),
        amount: amount.trim() || "غير متوفر",
        orderNumber: orderNumber.trim(),
        status: finalStatus || "شغال",
        accountOwner: accountOwner.trim() || "غير متوفر",
        depositor: depositor.trim() || "غير متوفر",
        city: finalCity || "جده",
        password: password.trim() || "asd@123#",
        notes: notes.trim() || undefined
      });

      setIsSuccess(true);
      
      // Reset form fields
      setClientName("");
      setAmount("");
      setOrderNumber("");
      setStatus("شغال");
      setCustomStatus("");
      setAccountOwner("");
      setDepositor("");
      setCity("جده");
      setCustomCity("");
      setPassword("asd@123#");
      setNotes("");

      setTimeout(() => {
        setIsSuccess(false);
        onBackToList();
      }, 2000);
    } catch (err) {
      console.error("Error submitting Form 1:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = 
    clientName.trim() !== "" && 
    orderNumber.trim() !== "" && 
    !isDuplicateOrder && 
    !isDuplicateClient &&
    (status !== "custom" || customStatus.trim() !== "") &&
    (city !== "أخرى" || customCity.trim() !== "");

  return (
    <div className="space-y-4 font-sans" dir="rtl">
      {/* Header with Back trigger */}
      <div className="flex justify-between items-center bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white flex items-center justify-center font-bold text-sm">
            F1
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm">استمارة إدخال البيانات (Form 1)</h3>
            <p className="text-[10px] text-slate-400">إدراج ومزامنة السجلات مباشرة مع Firebase</p>
          </div>
        </div>
        <button
          onClick={onBackToList}
          className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 border border-slate-200 hover:bg-slate-50 px-2.5 py-1.5 rounded-xl transition-colors"
        >
          <ArrowLeft size={14} />
          <span>العودة للقائمة</span>
        </button>
      </div>

      {/* Main Digital Form */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 relative overflow-hidden">
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-white/95 z-30 flex flex-col items-center justify-center p-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.8, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4 border border-emerald-100"
            >
              <CheckCircle size={32} />
            </motion.div>
            <h4 className="text-base font-bold text-slate-800">تم حفظ البيانات في Firebase!</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              تم مزامنة وإدراج السجل الجديد بنجاح في قاعدة البيانات وجدول الحسابات العام.
            </p>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 mb-2">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Info size={12} className="text-slate-400" />
              <span>ملاحظة: حقول (اسم العميل، المبلغ، رقم الطلب، والحالة) هي حقول الإكسل الأساسية.</span>
            </span>
          </div>

          {/* Row 1: Client Name */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <User size={13} className="text-slate-400" />
              <span>اسم العميل / الحساب: <span className="text-rose-500">*</span></span>
            </label>
            <input
              type="text"
              required
              placeholder="أدخل اسم العميل كاملاً (مثال: شركة سيول تقنية النظم)"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none transition-all ${
                isDuplicateClient 
                  ? "border-rose-400 bg-rose-50/30 text-rose-900 focus:border-rose-500" 
                  : "border-slate-200 focus:border-slate-800 focus:ring-2 focus:ring-slate-100"
              }`}
            />
          </div>

          {/* Row 2: Amount & Order Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Amount */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <DollarSign size={13} className="text-slate-400" />
                <span>المبلغ (ريال سعودي):</span>
              </label>
              <input
                type="text"
                placeholder="مثال: 150,000 (اختياري)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-slate-800 focus:outline-none"
              />
            </div>

            {/* Order Number / AnyDesk ID */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <Hash size={13} className="text-slate-400" />
                <span>رقم الطلب / AnyDesk ID: <span className="text-rose-500">*</span></span>
              </label>
              <input
                type="text"
                required
                placeholder="أدخل رقم الطلب الموحد"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none text-left font-mono transition-all ${
                  isDuplicateOrder
                    ? "border-rose-400 bg-rose-50/30 text-rose-900 focus:border-rose-500"
                    : orderNumber.trim() !== ""
                    ? "border-emerald-300 bg-emerald-50/10 focus:border-emerald-500"
                    : "border-slate-200 focus:border-slate-800"
                }`}
              />
            </div>
          </div>

          {/* Duplicate Warnings */}
          <AnimatePresence mode="wait">
            {isDuplicateOrder && matchingRecord && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-rose-50 border border-rose-100 p-3 rounded-xl flex items-start gap-2 text-rose-800 text-xs"
              >
                <AlertTriangle size={15} className="shrink-0 mt-0.5 text-rose-600" />
                <div>
                  <span className="font-bold block">تنبيه: رقم طلب مكرر!</span>
                  <span className="leading-relaxed">
                    رقم الطلب هذا ({orderNumber}) مسجل بالفعل باسم العميل: <b>{matchingRecord.clientName}</b>. يرجى تجنب إدخال طلبات مكررة.
                  </span>
                </div>
              </motion.div>
            )}

            {isDuplicateClient && matchingRecord && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-rose-50 border border-rose-100 p-3 rounded-xl flex items-start gap-2 text-rose-800 text-xs"
              >
                <AlertTriangle size={15} className="shrink-0 mt-0.5 text-rose-600" />
                <div>
                  <span className="font-bold block">تنبيه: العميل مسجل مسبقاً!</span>
                  <span className="leading-relaxed">
                    العميل "<b>{clientName}</b>" لديه بالفعل سجل فعال برقم طلب: <b>{matchingRecord.orderNumber}</b>.
                  </span>
                </div>
              </motion.div>
            )}

            {!isDuplicateOrder && !isDuplicateClient && orderNumber.trim() !== "" && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl flex items-center gap-2 text-emerald-800 text-xs"
              >
                <ShieldCheck size={15} className="text-emerald-600 shrink-0" />
                <span>رقم الطلب متاح وفريد لإضافته في Firebase.</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Row 3: Status & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Status (الحالة) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <Layers size={13} className="text-slate-400" />
                <span>الحالة:</span>
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as AccountStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-slate-800 focus:outline-none bg-white cursor-pointer"
              >
                <option value="شغال">شغال (Active)</option>
                <option value="موقف">موقف (Suspended)</option>
                <option value="موقف مؤقتا">موقف مؤقتا (Temp Suspended)</option>
                <option value="متجاوز">متجاوز (Exceeded)</option>
                <option value="مجمد">مجمد (Frozen)</option>
                <option value="موقف مننا">موقف مننا (Suspended by us)</option>
                <option value="اليوز موقف">اليوز موقف (User suspended)</option>
                <option value="سحب الشريحة">سحب الشريحة (SIM pulled)</option>
                <option value="الحد150 الف">الحد 150 الف (Limit 150k)</option>
                <option value="اتكلت">اتكلت (Finished)</option>
                <option value="أبو عبده">أبو عبده (Abu Abdo)</option>
                <option value="custom">أخرى - كتابة حالة مخصصة</option>
              </select>
              {status === "custom" && (
                <motion.input
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  type="text"
                  required
                  placeholder="اكتب الحالة المخصصة هنا..."
                  value={customStatus}
                  onChange={(e) => setCustomStatus(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 border border-amber-300 bg-amber-50/10 rounded-xl text-xs focus:border-amber-500 focus:outline-none"
                />
              )}
            </div>

            {/* City */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <MapPin size={13} className="text-slate-400" />
                <span>المدينة:</span>
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-slate-800 focus:outline-none bg-white cursor-pointer"
              >
                {CITIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {city === "أخرى" && (
                <motion.input
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  type="text"
                  required
                  placeholder="اكتب اسم المدينة هنا..."
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 border border-amber-300 bg-amber-50/10 rounded-xl text-xs focus:border-amber-500 focus:outline-none"
                />
              )}
            </div>
          </div>

          {/* Row 4: Supplementary Fields (Account Owner & Depositor) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Account Owner */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <User size={13} className="text-slate-400" />
                <span>صاحب الحساب المعتمد:</span>
              </label>
              <input
                type="text"
                placeholder="اسم صاحب الحساب أو المستفيد (اختياري)"
                value={accountOwner}
                onChange={(e) => setAccountOwner(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-slate-800 focus:outline-none"
              />
            </div>

            {/* Depositor */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <User size={13} className="text-slate-400" />
                <span>المودع المعتمد:</span>
              </label>
              <input
                type="text"
                placeholder="أدخل اسم المودع (اختياري)"
                value={depositor}
                onChange={(e) => setDepositor(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-slate-800 focus:outline-none"
              />
            </div>
          </div>

          {/* Row 5: Password */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <Key size={13} className="text-slate-400" />
              <span>كلمة المرور الموحدة للتعديل:</span>
            </label>
            <input
              type="text"
              placeholder="تلقائي: asd@123#"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-slate-800 focus:outline-none font-mono text-left"
            />
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">ملاحظات العمل الإضافية:</label>
            <textarea
              placeholder="أدخل أي ملاحظات مالية أو تفاصيل تخص عملية الربط والمتابعة..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-slate-800 focus:outline-none resize-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting || !isFormValid}
              className="w-full bg-slate-950 hover:bg-slate-900 text-white font-bold py-3.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-md shadow-slate-950/10 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "جاري الحفظ في قاعدة بيانات Firestore..." : "حفظ وإدراج السجل المالي"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
