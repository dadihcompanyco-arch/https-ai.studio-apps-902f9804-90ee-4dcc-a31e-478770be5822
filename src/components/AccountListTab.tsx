import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, Grid, List, Copy, Check, Filter, Smartphone, 
  MapPin, HelpCircle, FileSpreadsheet, PlusCircle, ArrowUpDown, Tag, DollarSign, Clipboard, Printer 
} from "lucide-react";
import { AccountRecord, STATUS_COLORS, AccountStatus } from "../types";

interface AccountListTabProps {
  records: AccountRecord[];
  onSelectRecord: (record: AccountRecord) => void;
  isAuthorized: boolean;
  onOpenAddForm: () => void;
  onPrintList: (filteredRecords: AccountRecord[], filterTitle: string) => void;
  onPrintSingle: (record: AccountRecord) => void;
}

export default function AccountListTab({ 
  records, 
  onSelectRecord, 
  isAuthorized,
  onOpenAddForm,
  onPrintList,
  onPrintSingle
}: AccountListTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("الكل");
  const [cityFilter, setCityFilter] = useState<string>("الكل");
  const [viewMode, setViewMode] = useState<"cards" | "spreadsheet">("cards");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"clientName" | "createdAt" | "status">("clientName");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Gather unique cities for filters
  const uniqueCities = ["الكل", ...Array.from(new Set(records.map(r => r.city)))];

  // Gather unique statuses for filters
  const uniqueStatuses = ["الكل", ...Array.from(new Set(records.map(r => r.status)))];

  const handleCopy = (e: React.MouseEvent, text: string, id: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Filter and sort records
  const processedRecords = records
    .filter(record => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        record.clientName.toLowerCase().includes(query) ||
        record.orderNumber.includes(query) ||
        record.amount.includes(query) ||
        record.accountOwner.toLowerCase().includes(query) ||
        record.depositor.toLowerCase().includes(query) ||
        record.city.toLowerCase().includes(query);

      const matchesStatus = statusFilter === "الكل" || record.status === statusFilter;
      const matchesCity = cityFilter === "الكل" || record.city === cityFilter;

      return matchesSearch && matchesStatus && matchesCity;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === "clientName") {
        comparison = a.clientName.localeCompare(b.clientName, "ar");
      } else if (sortBy === "createdAt") {
        comparison = a.createdAt.localeCompare(b.createdAt);
      } else if (sortBy === "status") {
        comparison = a.status.localeCompare(b.status, "ar");
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

  const toggleSort = (field: "clientName" | "createdAt" | "status") => {
    if (sortBy === field) {
      setSortOrder(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  return (
    <div className="space-y-4 font-sans" dir="rtl">
      {/* Search and Quick Filters Row */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3">
        <div className="flex gap-2.5">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="ابحث باسم العميل، رقم الطلب، المبلغ، أو صاحب الحساب..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2.5 pr-10 rounded-xl border border-slate-200 text-xs focus:border-slate-800 focus:outline-none text-right"
            />
            <Search size={15} className="absolute right-3 top-3 text-slate-400" />
          </div>

          {/* View Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/40 shrink-0">
            <button
              onClick={() => setViewMode("cards")}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === "cards" 
                  ? "bg-white text-slate-900 shadow-xs" 
                  : "text-slate-400 hover:text-slate-600"
              }`}
              title="عرض الكروت"
            >
              <Grid size={15} />
            </button>
            <button
              onClick={() => setViewMode("spreadsheet")}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === "spreadsheet" 
                  ? "bg-white text-slate-900 shadow-xs" 
                  : "text-slate-400 hover:text-slate-600"
              }`}
              title="عرض الجدول"
            >
              <FileSpreadsheet size={15} />
            </button>
          </div>
        </div>

        {/* Filter Badges Scroll Row */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
            <Filter size={10} />
            <span>تصفية بحسب الحالة:</span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full">
            {uniqueStatuses.map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                  statusFilter === status
                    ? "bg-slate-950 text-white border-slate-950 shadow-xs"
                    : "bg-slate-50 text-slate-600 border-slate-200/60 hover:bg-slate-100"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* City Filter Row */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400">المدينة:</span>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="px-2 py-1 bg-slate-50 border border-slate-200/60 rounded-lg text-[11px] font-semibold text-slate-600 focus:outline-none"
            >
              {uniqueCities.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Quick Sort Trigger */}
            <button
              onClick={() => toggleSort("clientName")}
              className="text-[10px] text-slate-500 font-semibold flex items-center gap-1 hover:text-slate-900 cursor-pointer"
            >
              <ArrowUpDown size={11} />
              <span>ترتيب أبجدي ({sortOrder === "asc" ? "تصاعدي" : "تنازلي"})</span>
            </button>

            {/* Quick PDF List Export Trigger */}
            <button
              onClick={() => {
                const activeFiltersText = `تصفية الحالة (${statusFilter}) وتصفية المدينة (${cityFilter})`;
                onPrintList(processedRecords, activeFiltersText);
              }}
              className="text-[10px] bg-slate-900 hover:bg-slate-950 text-white font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title="تصدير الحالات المصفاة لملف PDF"
            >
              <Printer size={11} />
              <span>تصدير PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main List Workspace */}
      <AnimatePresence mode="wait">
        {processedRecords.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-slate-400 text-xs"
          >
            لا توجد حسابات تطابق خيارات التصفية أو البحث.
          </motion.div>
        ) : viewMode === "cards" ? (
          // Visual bento card list layout
          <motion.div
            key="cards-view"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="space-y-2.5"
          >
            {processedRecords.map((record) => {
              const statusObj = STATUS_COLORS[record.status] || STATUS_COLORS["شغال"];
              return (
                <motion.div
                  key={record.id}
                  onClick={() => onSelectRecord(record)}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="bg-white rounded-xl border border-slate-200/50 hover:border-slate-300 p-3.5 shadow-xs hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-slate-800 tracking-tight text-right">
                        {record.clientName}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400">
                        <span className="flex items-center gap-0.5">
                          <MapPin size={10} />
                          <span>{record.city}</span>
                        </span>
                        <span>•</span>
                        <span>صاحب الحساب: {record.accountOwner}</span>
                        <span>•</span>
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded-md">
                          {record.amount} ريال
                        </span>
                      </div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border ${statusObj.bg} ${statusObj.border} whitespace-nowrap`}>
                      {record.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2.5 border-t border-slate-100/60 text-xs mt-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400">رقم الطلب:</span>
                      <span className="font-mono font-bold text-slate-700">{record.orderNumber}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => handleCopy(e, record.orderNumber, record.id)}
                        className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded-lg text-[11px] font-medium text-slate-600 transition-colors flex items-center gap-1"
                      >
                        {copiedId === record.id ? (
                          <>
                            <Check size={11} className="text-emerald-600" />
                            <span className="text-emerald-600">تم النسخ!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={11} />
                            <span>نسخ رقم الطلب</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          // High Fidelity Spreadsheet Grid Table View
          <motion.div
            key="spreadsheet-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
          >
            <div className="overflow-x-auto max-w-full">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 text-[10px] uppercase">
                    <th className="p-3 text-right">اسم العميل</th>
                    <th className="p-3 text-right">المبلغ</th>
                    <th className="p-3 text-right">رقم الطلب</th>
                    <th className="p-3 text-center">الحالة</th>
                    <th className="p-3 text-right">المودع</th>
                    <th className="p-3 text-right">المدينة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {processedRecords.map((record) => {
                    const statusObj = STATUS_COLORS[record.status] || STATUS_COLORS["شغال"];
                    return (
                      <tr 
                        key={record.id}
                        onClick={() => onSelectRecord(record)}
                        className="hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <td className="p-3 font-bold text-slate-800 whitespace-nowrap">
                          {record.clientName}
                        </td>
                        <td className="p-3 text-emerald-600 font-bold whitespace-nowrap">
                          {record.amount} ريال
                        </td>
                        <td className="p-3 text-slate-700 font-mono font-medium whitespace-nowrap">
                          {record.orderNumber}
                        </td>
                        <td className="p-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-md text-[9px] font-bold border ${statusObj.bg} ${statusObj.border}`}>
                            {record.status}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 whitespace-nowrap">
                          {record.depositor}
                        </td>
                        <td className="p-3 text-slate-600 whitespace-nowrap">
                          {record.city}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="bg-slate-50 p-3 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400">
              <span>إجمالي السجلات المعروضة: {processedRecords.length} سجل</span>
              <span>اسحب أفقياً لتصفح كامل أعمدة الجدول</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button for adding records directly if they are in the database */}
      {isAuthorized && (
        <div className="fixed bottom-20 left-6 z-40">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenAddForm}
            className="flex items-center gap-1.5 bg-slate-950 text-white font-semibold px-4 py-3 rounded-full shadow-lg hover:bg-slate-900 transition-all text-xs"
          >
            <PlusCircle size={15} />
            <span>إضافة سجل جديد</span>
          </motion.button>
        </div>
      )}
    </div>
  );
}
