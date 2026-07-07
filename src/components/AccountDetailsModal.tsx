import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, Copy, Check, Edit2, Trash2, MapPin, Key, User, 
  Hash, Shield, Layers, HelpCircle, Save, Info, AlertTriangle, DollarSign, Printer 
} from "lucide-react";
import { AccountRecord, STATUS_COLORS, CITIES } from "../types";

interface AccountDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: AccountRecord | null;
  isAuthorized: boolean;
  onUpdate: (updatedRecord: AccountRecord) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onRequestUnlock: () => void;
  onPrintSingle: (record: AccountRecord) => void;
}

export default function AccountDetailsModal({
  isOpen,
  onClose,
  record,
  isAuthorized,
  onUpdate,
  onDelete,
  onRequestUnlock,
  onPrintSingle
}: AccountDetailsModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedRecord, setEditedRecord] = useState<AccountRecord | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [customStatusActive, setCustomStatusActive] = useState(false);
  const [customStatusText, setCustomStatusText] = useState("");
  const [customCityActive, setCustomCityActive] = useState(false);
  const [customCityText, setCustomCityText] = useState("");

  const PREDEFINED_STATUSES = [
    "شغال", "موقف", "موقف مؤقتا", "متجاوز", "مجمد", "موقف مننا", "اليوز موقف", "سحب الشريحة", "الحد150 الف", "اتكلت", "أبو عبده"
  ];

  // Sync edits when record changes or when edit state starts
  useEffect(() => {
    if (record) {
      setEditedRecord({ ...record });
      
      const isCustomStatus = !PREDEFINED_STATUSES.includes(record.status);
      setCustomStatusActive(isCustomStatus);
      setCustomStatusText(isCustomStatus ? record.status : "");

      const isCustomCity = !CITIES.includes(record.city);
      setCustomCityActive(isCustomCity);
      setCustomCityText(isCustomCity ? record.city : "");
    }
    setIsEditing(false);
    setShowDeleteConfirm(false);
  }, [record, isOpen]);

  if (!record || !editedRecord) return null;

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const handleInputChange = (field: keyof AccountRecord, value: any) => {
    setEditedRecord(prev => prev ? { ...prev, [field]: value } : null);
  };

  const handleSaveChanges = async () => {
    if (!editedRecord) return;
    setIsSaving(true);
    try {
      const finalStatus = customStatusActive ? customStatusText.trim() : editedRecord.status;
      const finalCity = customCityActive ? customCityText.trim() : editedRecord.city;

      const updated = {
        ...editedRecord,
        status: finalStatus || "شغال",
        city: finalCity || "جده",
        updatedAt: new Date().toISOString()
      };
      await onUpdate(updated);
      setIsEditing(false);
    } catch (err) {
      console.error("Error saving record:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRecord = async () => {
    setIsSaving(true);
    try {
      await onDelete(record.id);
      onClose();
    } catch (err) {
      console.error("Error deleting record:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const statusObj = STATUS_COLORS[record.status] || STATUS_COLORS["شغال"];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="w-full max-w-md bg-slate-50 rounded-2xl shadow-2xl overflow-hidden border border-slate-100 font-sans flex flex-col max-h-[90vh]"
            dir="rtl"
          >
            {/* Header */}
            <div className="bg-slate-950 p-5 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-900 border border-slate-800 rounded-xl">
                  <Info size={18} className="text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-bold text-base">تفاصيل الحساب المالية</h3>
                  <p className="text-xs text-slate-400">إدارة وتعديل ومزامنة الحقول المحددة</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {record && !isEditing && (
                  <button
                    onClick={() => onPrintSingle(record)}
                    className="text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:bg-slate-850 px-2.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                    title="طباعة كشف الحساب لـ PDF"
                  >
                    <Printer size={13} />
                    <span>طباعة PDF</span>
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="text-slate-400 hover:text-white p-1.5 hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {isEditing ? (
                // Editing Mode Form
                <div className="space-y-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  
                  {/* Client Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                      <User size={13} /> اسم العميل / الحساب
                    </label>
                    <input
                      type="text"
                      value={editedRecord.clientName}
                      onChange={(e) => handleInputChange("clientName", e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-800 focus:outline-none"
                    />
                  </div>

                  {/* Amount */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                      <DollarSign size={13} /> المبلغ (ريال سعودي)
                    </label>
                    <input
                      type="text"
                      value={editedRecord.amount}
                      onChange={(e) => handleInputChange("amount", e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-800 focus:outline-none font-bold text-emerald-800"
                    />
                  </div>

                  {/* Order Number & Owner */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                        <User size={13} /> اسم صاحب الحساب
                      </label>
                      <input
                        type="text"
                        value={editedRecord.accountOwner}
                        onChange={(e) => handleInputChange("accountOwner", e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                        <Hash size={13} /> رقم الطلب / AnyDesk ID
                      </label>
                      <input
                        type="text"
                        value={editedRecord.orderNumber}
                        onChange={(e) => handleInputChange("orderNumber", e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:border-slate-800 focus:outline-none text-left"
                      />
                    </div>
                  </div>

                  {/* Status & City */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                        <Layers size={13} /> الحالة
                      </label>
                      <select
                        value={customStatusActive ? "custom" : editedRecord.status}
                        onChange={(e) => {
                          if (e.target.value === "custom") {
                            setCustomStatusActive(true);
                          } else {
                            setCustomStatusActive(false);
                            handleInputChange("status", e.target.value);
                          }
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-800 focus:outline-none bg-white"
                      >
                        <option value="شغال">شغال</option>
                        <option value="موقف">موقف</option>
                        <option value="موقف مؤقتا">موقف مؤقتا</option>
                        <option value="متجاوز">متجاوز</option>
                        <option value="مجمد">مجمد</option>
                        <option value="موقف مننا">موقف مننا</option>
                        <option value="اليوز موقف">اليوز موقف</option>
                        <option value="سحب الشريحة">سحب الشريحة</option>
                        <option value="الحد150 الف">الحد 150 الف</option>
                        <option value="اتكلت">اتكلت</option>
                        <option value="أبو عبده">أبو عبده</option>
                        <option value="custom">أخرى - حالة مخصصة</option>
                      </select>
                      {customStatusActive && (
                        <input
                          type="text"
                          required
                          placeholder="الحالة المخصصة..."
                          value={customStatusText}
                          onChange={(e) => setCustomStatusText(e.target.value)}
                          className="w-full mt-1 px-3 py-2 border border-amber-300 bg-amber-50/10 rounded-xl text-xs focus:border-amber-500 focus:outline-none"
                        />
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                        <MapPin size={13} /> المدينة
                      </label>
                      <select
                        value={customCityActive ? "أخرى" : editedRecord.city}
                        onChange={(e) => {
                          if (e.target.value === "أخرى") {
                            setCustomCityActive(true);
                          } else {
                            setCustomCityActive(false);
                            handleInputChange("city", e.target.value);
                          }
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-800 focus:outline-none bg-white"
                      >
                        {CITIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      {customCityActive && (
                        <input
                          type="text"
                          required
                          placeholder="المدينة المخصصة..."
                          value={customCityText}
                          onChange={(e) => setCustomCityText(e.target.value)}
                          className="w-full mt-1 px-3 py-2 border border-amber-300 bg-amber-50/10 rounded-xl text-xs focus:border-amber-500 focus:outline-none"
                        />
                      )}
                    </div>
                  </div>

                  {/* Depositor & Password */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                        <User size={13} /> المودع
                      </label>
                      <input
                        type="text"
                        value={editedRecord.depositor}
                        onChange={(e) => handleInputChange("depositor", e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                        <Key size={13} /> كلمة المرور الموحدة
                      </label>
                      <input
                        type="text"
                        value={editedRecord.password}
                        onChange={(e) => handleInputChange("password", e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-800 focus:outline-none text-left font-mono"
                      />
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">ملاحظات إضافية</label>
                    <textarea
                      value={editedRecord.notes || ""}
                      onChange={(e) => handleInputChange("notes", e.target.value)}
                      rows={2}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-800 focus:outline-none resize-none"
                    />
                  </div>
                </div>
              ) : (
                // View Mode
                <div className="space-y-4">
                  {/* Card Premium Look */}
                  <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 shadow-lg border border-slate-700/50 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl"></div>
                    
                    <div className="flex justify-between items-start mb-3">
                      <div className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        معاملة مالية معتمدة
                      </div>
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${statusObj.bg} ${statusObj.border} bg-opacity-100`}>
                        {record.status}
                      </span>
                    </div>

                    <h4 className="text-lg font-bold mb-1 tracking-tight text-white">{record.clientName}</h4>
                    <p className="text-xs text-slate-400 mb-4 flex items-center gap-1">
                      <MapPin size={12} /> {record.city}
                    </p>

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-800">
                      <div>
                        <span className="text-[10px] uppercase text-slate-400 block mb-0.5">صاحب الحساب</span>
                        <span className="text-sm font-semibold text-white">{record.accountOwner}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase text-slate-400 block mb-0.5">رقم الطلب</span>
                        <span className="text-sm font-mono font-bold text-white tracking-wider">{record.orderNumber}</span>
                      </div>
                    </div>
                  </div>

                  {/* Fields Detail List */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3.5">
                    
                    {/* Amount Row */}
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
                          <DollarSign size={15} />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">المبلغ المالي المعتمد</span>
                          <span className="text-sm font-bold text-emerald-700">{record.amount} ريال سعودي</span>
                        </div>
                      </div>
                    </div>

                    {/* Order Number Row */}
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-600 border border-slate-100">
                          <Hash size={15} />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">رقم الطلب / AnyDesk ID</span>
                          <span className="text-sm font-mono font-bold text-slate-800">{record.orderNumber}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleCopy(record.orderNumber, "order")}
                        className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-800 transition-colors flex items-center gap-1 text-xs border border-transparent hover:border-slate-100"
                      >
                        {copiedField === "order" ? (
                          <>
                            <Check size={14} className="text-emerald-600" />
                            <span className="text-emerald-600">نسخ!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            <span>نسخ</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Password Row */}
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-600 border border-slate-100">
                          <Key size={15} />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">كلمة المرور الموحدة</span>
                          <span className="text-sm font-mono font-bold text-slate-800">{record.password}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleCopy(record.password, "password")}
                        className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-800 transition-colors flex items-center gap-1 text-xs border border-transparent hover:border-slate-100"
                      >
                        {copiedField === "password" ? (
                          <>
                            <Check size={14} className="text-emerald-600" />
                            <span className="text-emerald-600">نسخ!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            <span>نسخ</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Depositor Row */}
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-600 border border-slate-100">
                          <User size={15} />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">المودع المعتمد</span>
                          <span className="text-sm font-medium text-slate-800">{record.depositor}</span>
                        </div>
                      </div>
                    </div>

                    {/* Notes Row */}
                    {record.notes && (
                      <div className="py-2">
                        <span className="text-[10px] text-slate-400 block mb-1">ملاحظات العمل</span>
                        <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed">
                          {record.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Delete Confirmation Alert Box */}
              <AnimatePresence>
                {showDeleteConfirm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-rose-50 border border-rose-100 rounded-2xl p-4 space-y-3"
                  >
                    <div className="flex items-start gap-2 text-rose-800 text-sm">
                      <AlertTriangle size={16} className="shrink-0 mt-0.5 text-rose-600" />
                      <div>
                        <span className="font-bold block">تأكيد حذف السجل!</span>
                        <span className="text-xs text-rose-700 leading-relaxed">
                          هل أنت متأكد تماماً من رغبتك في حذف هذا الحساب؟ لا يمكن التراجع عن هذه العملية بعد إتمامها.
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 text-xs">
                      <button
                        onClick={handleDeleteRecord}
                        disabled={isSaving}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                      >
                        {isSaving ? "جاري الحذف..." : "نعم، احذف السجل"}
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(false)}
                        className="bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg transition-colors hover:bg-slate-50"
                      >
                        تراجع
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Actions */}
            <div className="p-4 bg-white border-t border-slate-100 shrink-0">
              {isEditing ? (
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveChanges}
                    disabled={
                      isSaving || 
                      !editedRecord.clientName.trim() || 
                      !editedRecord.orderNumber.trim() || 
                      (customStatusActive && !customStatusText.trim()) || 
                      (customCityActive && !customCityText.trim())
                    }
                    className="flex-1 bg-slate-950 hover:bg-slate-900 text-white font-semibold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-slate-950/10"
                  >
                    <Save size={16} />
                    <span>حفظ التعديلات</span>
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    disabled={isSaving}
                    className="px-4 py-3 bg-slate-50 border border-slate-200 text-slate-600 font-medium rounded-xl text-sm transition-colors hover:bg-slate-100"
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  {isAuthorized ? (
                    <>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="flex-1 bg-slate-950 hover:bg-slate-900 text-white font-semibold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Edit2 size={15} />
                        <span>تعديل السجل</span>
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="p-3 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 rounded-xl transition-colors"
                        title="حذف الحساب"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={onRequestUnlock}
                      className="w-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/60 font-semibold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Shield size={15} />
                      <span>هل ترغب بالتعديل؟ افتح القفل</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
