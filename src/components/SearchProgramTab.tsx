import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Copy, Check, ShieldAlert, Key, MapPin, Hash, User, RefreshCw, Smartphone, DollarSign, Printer } from "lucide-react";
import { AccountRecord, STATUS_COLORS } from "../types";

interface SearchProgramTabProps {
  records: AccountRecord[];
  onSelectRecord: (record: AccountRecord) => void;
  onPrintSingle: (record: AccountRecord) => void;
}

export default function SearchProgramTab({ records, onSelectRecord, onPrintSingle }: SearchProgramTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Filter records based on search query
  const filteredList = records.filter(record => 
    record.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.orderNumber.includes(searchQuery) ||
    record.amount.includes(searchQuery) ||
    record.accountOwner.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Find the currently viewed record
  const currentRecord = records.find(r => r.id === selectedId) || filteredList[0] || records[0];

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const activeStatusColor = currentRecord 
    ? (currentRecord.status === "شغال" ? "text-emerald-600 font-bold" : "text-rose-600 font-bold")
    : "text-slate-600";

  return (
    <div className="space-y-4 font-sans" dir="rtl">
      {/* Search Bar / Selector */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4.5 space-y-3.5">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <Search size={16} className="text-slate-400" />
          <span>ابحث باسم العميل أو صاحب الحساب هنا:</span>
        </h3>
        
        <div className="relative">
          <input
            type="text"
            placeholder="ابحث هنا عن العميل لتعبئة بيانات الجدول تلقائياً..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              // Auto-select first search result if available
              const found = records.find(r => 
                r.clientName.toLowerCase().includes(e.target.value.toLowerCase())
              );
              if (found) setSelectedId(found.id);
            }}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-100 pl-10 text-right"
          />
          <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
        </div>

        {/* Quick Dropdown Picker */}
        <div className="space-y-1">
          <label className="text-[11px] text-slate-400 font-semibold block">اختر عميلاً مباشراً من القائمة:</label>
          <select
            value={selectedId || (currentRecord?.id || "")}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-800 focus:outline-none bg-slate-50 text-slate-700 font-medium cursor-pointer"
          >
            {records.map(r => (
              <option key={r.id} value={r.id}>
                {r.clientName} ({r.orderNumber})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Lookup Card - Exact High Fidelity Excel Replica */}
      {currentRecord ? (
        <motion.div
          layout
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
        >
          {/* Replica Header Banner */}
          <div className="bg-slate-950 p-4.5 text-center border-b border-slate-100">
            <h2 className="text-white font-bold text-sm tracking-wide">
              نظام استعلام الحسابات والـ (ALSULTAN)
            </h2>
            <p className="text-[10px] text-slate-400 mt-0.5">
              الأهلي كابيتال - نظام البحث والتحقق التلقائي للطلبات
            </p>
          </div>

          {/* Table Container mirroring the Excel Image */}
          <div className="p-4 sm:p-5">
            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200 shadow-sm">
              
              {/* Row 1: Client Name / Selector */}
              <div className="grid grid-cols-12 min-h-[48px]">
                <div className="col-span-5 sm:col-span-4 bg-slate-50 p-3 flex items-center border-l border-slate-200">
                  <span className="text-xs font-bold text-slate-600">اسم العميل:</span>
                </div>
                <div className="col-span-7 sm:col-span-8 p-3 flex items-center justify-between bg-white">
                  <span className="text-sm font-bold text-slate-800">{currentRecord.clientName}</span>
                  <button 
                    onClick={() => onSelectRecord(currentRecord)} 
                    className="text-xs text-slate-500 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 px-2 py-1 rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Smartphone size={12} />
                    <span>عرض كامل</span>
                  </button>
                </div>
              </div>

              {/* Row 2: Amount (المبلغ) */}
              <div className="grid grid-cols-12 min-h-[48px]">
                <div className="col-span-5 sm:col-span-4 bg-slate-50 p-3 flex items-center border-l border-slate-200">
                  <span className="text-xs font-bold text-slate-600">المبلغ المعتمد:</span>
                </div>
                <div className="col-span-7 sm:col-span-8 p-3 flex items-center bg-white justify-between">
                  <span className="text-sm font-bold text-emerald-700">{currentRecord.amount} ريال</span>
                  <button
                    onClick={() => handleCopy(currentRecord.amount, "amount")}
                    className="p-1 hover:bg-slate-50 rounded text-slate-400 hover:text-slate-800 transition-colors"
                  >
                    {copiedField === "amount" ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>

              {/* Row 3: Account Status */}
              <div className="grid grid-cols-12 min-h-[48px]">
                <div className="col-span-5 sm:col-span-4 bg-slate-50 p-3 flex items-center border-l border-slate-200">
                  <span className="text-xs font-bold text-slate-600">الحالة:</span>
                </div>
                <div className="col-span-7 sm:col-span-8 p-3 flex items-center bg-white">
                  <span className={`text-sm ${activeStatusColor}`}>
                    {currentRecord.status}
                  </span>
                </div>
              </div>

              {/* Row 4: Account Owner */}
              <div className="grid grid-cols-12 min-h-[48px]">
                <div className="col-span-5 sm:col-span-4 bg-slate-50 p-3 flex items-center border-l border-slate-200">
                  <span className="text-xs font-bold text-slate-600">اسم صاحب الحساب:</span>
                </div>
                <div className="col-span-7 sm:col-span-8 p-3 flex items-center bg-white">
                  <span className="text-sm font-semibold text-slate-800">{currentRecord.accountOwner}</span>
                </div>
              </div>

              {/* Row 5: Order Number */}
              <div className="grid grid-cols-12 min-h-[48px]">
                <div className="col-span-5 sm:col-span-4 bg-slate-50 p-3 flex items-center border-l border-slate-200">
                  <span className="text-xs font-bold text-slate-600">رقم الطلب / AnyDesk:</span>
                </div>
                <div className="col-span-7 sm:col-span-8 p-3 flex items-center justify-between bg-white">
                  <span className="text-sm font-mono font-bold text-slate-800 tracking-wider">
                    {currentRecord.orderNumber}
                  </span>
                  <button
                    onClick={() => handleCopy(currentRecord.orderNumber, "order")}
                    className="p-1 hover:bg-slate-50 rounded text-slate-400 hover:text-slate-800 transition-colors"
                  >
                    {copiedField === "order" ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>

              {/* Row 6: Depositor */}
              <div className="grid grid-cols-12 min-h-[48px]">
                <div className="col-span-5 sm:col-span-4 bg-slate-50 p-3 flex items-center border-l border-slate-200">
                  <span className="text-xs font-bold text-slate-600">المودع</span>
                </div>
                <div className="col-span-7 sm:col-span-8 p-3 flex items-center bg-white">
                  <span className="text-sm text-slate-700">{currentRecord.depositor}</span>
                </div>
              </div>

              {/* Row 7: Account City */}
              <div className="grid grid-cols-12 min-h-[48px]">
                <div className="col-span-5 sm:col-span-4 bg-slate-50 p-3 flex items-center border-l border-slate-200">
                  <span className="text-xs font-bold text-slate-600">المدينة</span>
                </div>
                <div className="col-span-7 sm:col-span-8 p-3 flex items-center bg-white">
                  <span className="text-sm text-slate-700">{currentRecord.city}</span>
                </div>
              </div>

              {/* Row 8: Unified Password */}
              <div className="grid grid-cols-12 min-h-[48px]">
                <div className="col-span-5 sm:col-span-4 bg-slate-50 p-3 flex items-center border-l border-slate-200">
                  <span className="text-xs font-bold text-slate-600">كلمة المرور الموحدة</span>
                </div>
                <div className="col-span-7 sm:col-span-8 p-3 flex items-center justify-between bg-white font-mono">
                  <span className="text-sm font-bold text-slate-800">{currentRecord.password}</span>
                  <button
                    onClick={() => handleCopy(currentRecord.password, "password")}
                    className="p-1 hover:bg-slate-50 rounded text-slate-400 hover:text-slate-800 transition-colors"
                  >
                    {copiedField === "password" ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>

            </div>

            {/* Print Statement PDF button */}
            <div className="mt-5 pt-3.5 border-t border-slate-100 flex gap-2">
              <button
                onClick={() => onPrintSingle(currentRecord)}
                className="w-full bg-slate-900 hover:bg-slate-950 text-white text-xs font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-slate-900/10"
              >
                <Printer size={13} />
                <span>طباعة كـ PDF (كشف الحساب الموحد)</span>
              </button>
            </div>

            {/* Micro details or actions */}
            <div className="mt-4 flex justify-between items-center text-[10px] text-slate-400">
              <span>تحديث تلقائي من قاعدة البيانات Firebase</span>
              <span>آخر تحديث: {new Date(currentRecord.updatedAt).toLocaleDateString("ar-SA")}</span>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-slate-400 text-sm">
          لم يتم العثور على أي حسابات في قاعدة البيانات.
        </div>
      )}
    </div>
  );
}
