import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  collection, onSnapshot, addDoc, doc, updateDoc, 
  deleteDoc, writeBatch, getDocs 
} from "firebase/firestore";
import { db } from "./firebase";
import { AccountRecord, AccountStatus } from "./types";
import { INITIAL_RECORDS } from "./initialData";

// Components
import PhoneFrame from "./components/PhoneFrame";
import SearchProgramTab from "./components/SearchProgramTab";
import AccountListTab from "./components/AccountListTab";
import AddAccountTab from "./components/AddAccountTab";
import PasswordModal from "./components/PasswordModal";
import AccountDetailsModal from "./components/AccountDetailsModal";

// Icons
import { 
  Search, Lock, Unlock, FileSpreadsheet, PlusCircle, 
  Database, RefreshCw, Key, ShieldCheck, AlertCircle, Info 
} from "lucide-react";

export default function App() {
  const [records, setRecords] = useState<AccountRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  
  // Navigation: "search" | "list" | "add"
  const [activeTab, setActiveTab] = useState<"search" | "list" | "add">("search");
  
  // Security Permissions: isAuthorized is true if they entered asd@123#
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  
  // Detail Modal
  const [selectedRecord, setSelectedRecord] = useState<AccountRecord | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  
  // UI Alerts / Toast messages
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "info" | "error">("success");

  // PDF / Print System State
  const [printPayload, setPrintPayload] = useState<{
    type: "single" | "list";
    data: any;
    title: string;
  } | null>(null);

  const handlePrintSingle = (record: AccountRecord) => {
    setPrintPayload({
      type: "single",
      data: record,
      title: `كشف حساب - ${record.clientName}`
    });
    showToast("جاري إعداد مستند الـ PDF للطباعة...", "info");
  };

  const handlePrintList = (filteredRecords: AccountRecord[], filterTitle: string) => {
    setPrintPayload({
      type: "list",
      data: filteredRecords,
      title: `تقرير جدول الحسابات - ${filterTitle}`
    });
    showToast("جاري تجهيز تقرير الـ PDF للطباعة...", "info");
  };

  useEffect(() => {
    if (printPayload) {
      const timer = setTimeout(() => {
        window.print();
        setPrintPayload(null);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [printPayload]);

  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Real-time listener for Firestore records
  useEffect(() => {
    setLoading(true);
    const accountsCol = collection(db, "accounts");
    
    const unsubscribe = onSnapshot(accountsCol, async (snapshot) => {
      const fetchedRecords: AccountRecord[] = [];
      snapshot.forEach((docSnap) => {
        fetchedRecords.push({
          id: docSnap.id,
          ...docSnap.data()
        } as AccountRecord);
      });

      // If Firestore database is completely empty, trigger automatic seeding with initial data!
      if (snapshot.empty && !seeding) {
        setSeeding(true);
        showToast("جاري تهيئة قاعدة البيانات بالبيانات النموذجية...", "info");
        try {
          const batch = writeBatch(db);
          INITIAL_RECORDS.forEach((record) => {
            const newDocRef = doc(collection(db, "accounts"));
            const { id, ...recordWithoutId } = record;
            batch.set(newDocRef, {
              ...recordWithoutId,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });
          });
          await batch.commit();
          showToast("تم تهيئة قاعدة البيانات بنجاح!", "success");
        } catch (err) {
          console.error("Database seeding failed:", err);
          showToast("فشلت تهيئة قاعدة البيانات النموذجية", "error");
        } finally {
          setSeeding(false);
        }
      } else {
        // Sort alphabetically by clientName by default
        fetchedRecords.sort((a, b) => a.clientName.localeCompare(b.clientName, "ar"));
        setRecords(fetchedRecords);
        setLoading(false);
      }
    }, (error) => {
      console.error("Firestore loading error:", error);
      showToast("فشل في الاتصال بقاعدة البيانات", "error");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Action: Add record to Firestore
  const handleAddRecord = async (newRecordData: Omit<AccountRecord, "id" | "createdAt" | "updatedAt">) => {
    try {
      const accountsCol = collection(db, "accounts");
      await addDoc(accountsCol, {
        ...newRecordData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      showToast("تم إدراج الحساب الجديد في الجدول العام بنجاح", "success");
    } catch (err) {
      console.error("Failed to add record:", err);
      showToast("خطأ أثناء إضافة السجل", "error");
      throw err;
    }
  };

  // Action: Update record in Firestore
  const handleUpdateRecord = async (updatedRecord: AccountRecord) => {
    try {
      const { id, ...data } = updatedRecord;
      const recordDocRef = doc(db, "accounts", id);
      await updateDoc(recordDocRef, {
        ...data,
        updatedAt: new Date().toISOString()
      });
      showToast("تم حفظ التعديلات وتحديث السجل بنجاح", "success");
      
      // Update locally selected record state as well to reflect immediately in modal
      if (selectedRecord && selectedRecord.id === id) {
        setSelectedRecord(updatedRecord);
      }
    } catch (err) {
      console.error("Failed to update record:", err);
      showToast("فشل تحديث السجل بقاعدة البيانات", "error");
      throw err;
    }
  };

  // Action: Delete record in Firestore
  const handleDeleteRecord = async (id: string) => {
    try {
      const recordDocRef = doc(db, "accounts", id);
      await deleteDoc(recordDocRef);
      showToast("تم حذف سجل الحساب بنجاح", "success");
    } catch (err) {
      console.error("Failed to delete record:", err);
      showToast("فشل حذف السجل", "error");
      throw err;
    }
  };

  const handlePasswordSuccess = () => {
    setIsAuthorized(true);
    showToast("تم تفعيل صلاحيات المشرف والتعديل بنجاح!", "success");
  };

  const handleLogoutAdmin = () => {
    setIsAuthorized(false);
    showToast("تم تسجيل الخروج وقفل التعديل", "info");
  };

  return (
    <PhoneFrame>
      {/* App Header Area */}
      <div className="bg-slate-950 p-4.5 text-white shrink-0 shadow-md relative" dir="rtl">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-md shadow-emerald-500/20">
              <Database size={18} className="text-slate-950" />
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-tight">مستشار حسابات الأهلي</h1>
              <p className="text-[10px] text-slate-400">إدارة قاعدة AnyDesk ومزامنة البيانات</p>
            </div>
          </div>

          {/* Quick Lock / Permission Switcher */}
          <div className="flex items-center">
            {isAuthorized ? (
              <button
                onClick={handleLogoutAdmin}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold hover:bg-emerald-500/20 transition-all cursor-pointer"
              >
                <Unlock size={11} />
                <span>مشرف نشط</span>
              </button>
            ) : (
              <button
                onClick={() => setShowPasswordModal(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 text-[10px] font-bold hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
              >
                <Lock size={11} />
                <span>مغلق للتعديل</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main View Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        {/* Loading Spinner */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-3">
            <RefreshCw size={24} className="animate-spin text-slate-400" />
            <span className="text-xs text-slate-400 font-medium">جاري المزامنة مع Firestore...</span>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === "search" && (
              <motion.div
                key="search-tab"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
              >
                <SearchProgramTab 
                  records={records} 
                  onSelectRecord={(rec) => {
                    setSelectedRecord(rec);
                    setShowDetailModal(true);
                  }}
                  onPrintSingle={handlePrintSingle}
                />
              </motion.div>
            )}

            {activeTab === "list" && (
              <motion.div
                key="list-tab"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
              >
                <AccountListTab 
                  records={records} 
                  onSelectRecord={(rec) => {
                    setSelectedRecord(rec);
                    setShowDetailModal(true);
                  }}
                  isAuthorized={isAuthorized}
                  onOpenAddForm={() => setActiveTab("add")}
                  onPrintList={handlePrintList}
                  onPrintSingle={handlePrintSingle}
                />
              </motion.div>
            )}

            {activeTab === "add" && (
              <motion.div
                key="add-tab"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
              >
                <AddAccountTab 
                  existingRecords={records}
                  onAddRecord={handleAddRecord}
                  onBackToList={() => setActiveTab("list")}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Dynamic Toast Alerts System */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg flex items-center gap-2 max-w-sm w-[90%] border"
            dir="rtl"
            style={{
              backgroundColor: toastType === "success" ? "#ecfdf5" : toastType === "error" ? "#fff1f2" : "#f0f9ff",
              color: toastType === "success" ? "#047857" : toastType === "error" ? "#be123c" : "#0369a1",
              borderColor: toastType === "success" ? "#a7f3d0" : toastType === "error" ? "#fecdd3" : "#bae6fd"
            }}
          >
            {toastType === "success" ? (
              <ShieldCheck size={14} className="shrink-0" />
            ) : toastType === "error" ? (
              <AlertCircle size={14} className="shrink-0" />
            ) : (
              <Info size={14} className="shrink-0" />
            )}
            <span className="leading-relaxed">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Tabs Navigation bar */}
      <div className="bg-white border-t border-slate-200 p-2 shrink-0 select-none z-30" dir="rtl">
        <div className="grid grid-cols-3 gap-1">
          {/* Tab 1: برنامج البحث */}
          <button
            onClick={() => setActiveTab("search")}
            className={`flex flex-col items-center justify-center py-2.5 rounded-xl transition-all ${
              activeTab === "search" 
                ? "bg-slate-950 text-white font-bold" 
                : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Search size={16} />
            <span className="text-[10px] mt-1">برنامج البحث</span>
          </button>

          {/* Tab 2: بيانات الحسابات */}
          <button
            onClick={() => setActiveTab("list")}
            className={`flex flex-col items-center justify-center py-2.5 rounded-xl transition-all ${
              activeTab === "list" 
                ? "bg-slate-950 text-white font-bold" 
                : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
            }`}
          >
            <FileSpreadsheet size={16} />
            <span className="text-[10px] mt-1">بيانات الحسابات</span>
          </button>

          {/* Tab 3: إضافة حساب */}
          <button
            onClick={() => setActiveTab("add")}
            className={`flex flex-col items-center justify-center py-2.5 rounded-xl transition-all ${
              activeTab === "add" 
                ? "bg-slate-950 text-white font-bold" 
                : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
            }`}
          >
            <PlusCircle size={16} />
            <span className="text-[10px] mt-1">إضافة حساب</span>
          </button>
        </div>
      </div>

      {/* Password Authorization Guard Modal */}
      <PasswordModal 
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onSuccess={handlePasswordSuccess}
      />

      {/* Detail & Modify Account Modal */}
      <AccountDetailsModal 
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedRecord(null);
        }}
        record={selectedRecord}
        isAuthorized={isAuthorized}
        onUpdate={handleUpdateRecord}
        onDelete={handleDeleteRecord}
        onRequestUnlock={() => {
          setShowDetailModal(false);
          setShowPasswordModal(true);
        }}
        onPrintSingle={handlePrintSingle}
      />

      {/* Official PDF/Print Document Container (Visible ONLY in print media) */}
      {printPayload && (
        <div id="pdf-print-area" className="hidden print:block font-sans" dir="rtl">
          {/* Document Header */}
          <div className="border-b-4 border-slate-950 pb-6 mb-8 flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-slate-950 flex items-center justify-center text-white font-extrabold text-2xl">
                  S
                </div>
                <div>
                  <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">نظام الـ ALSULTAN لإدارة واستعلام الحسابات</h1>
                  <span className="text-[11px] text-slate-500 font-bold block">منصة إدارة AnyDesk والمزامنة التلقائية للأهلي كابيتال</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed max-w-lg">
                كشف رسمي معتمد ومصدق آلياً من قاعدة البيانات السحابية لتتبع الحسابات والعمليات المالية. يرجى مراجعة وتدقيق حقول البيانات وتوقيع الأطراف المعتمدة.
              </p>
            </div>
            <div className="text-left font-mono text-[10px] text-slate-600 space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-800 mb-1 text-xs font-sans">معلومات المستند</div>
              <div>تاريخ التصدير: {new Date().toLocaleDateString("ar-SA")}</div>
              <div>وقت التصدير: {new Date().toLocaleTimeString("ar-SA")}</div>
              <div>حالة الترخيص: {isAuthorized ? "مشرف نظام معتمد" : "مستعلم عام"}</div>
              <div>رقم الوثيقة آلياً: #{Math.floor(100000 + Math.random() * 900000)}</div>
            </div>
          </div>

          {/* Document Title Header Block */}
          <div className="text-center my-6 bg-slate-100 py-3 rounded-xl border border-slate-200">
            <h2 className="text-sm font-extrabold text-slate-900">{printPayload.title}</h2>
          </div>

          {/* Document Data Render */}
          {printPayload.type === "single" ? (
            (() => {
              const r = printPayload.data as AccountRecord;
              return (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">اسم العميل المعتمد</span>
                      <span className="text-sm font-extrabold text-slate-900">{r.clientName}</span>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">المبلغ المالي المعتمد</span>
                      <span className="text-sm font-extrabold text-emerald-800">{r.amount} ريال سعودي</span>
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-xs text-right">
                      <tbody className="divide-y divide-slate-200">
                        <tr className="bg-slate-50/50">
                          <td className="px-5 py-3 font-bold text-slate-600 w-1/3">رقم الطلب / AnyDesk ID</td>
                          <td className="px-5 py-3 font-mono font-bold text-slate-900 tracking-wider">{r.orderNumber}</td>
                        </tr>
                        <tr>
                          <td className="px-5 py-3 font-bold text-slate-600">الحالة التشغيلية</td>
                          <td className="px-5 py-3 font-bold text-slate-900">{r.status}</td>
                        </tr>
                        <tr className="bg-slate-50/50">
                          <td className="px-5 py-3 font-bold text-slate-600">صاحب الحساب المعتمد</td>
                          <td className="px-5 py-3 font-semibold text-slate-900">{r.accountOwner || "غير متوفر"}</td>
                        </tr>
                        <tr>
                          <td className="px-5 py-3 font-bold text-slate-600">المودع المعتمد</td>
                          <td className="px-5 py-3 font-medium text-slate-900">{r.depositor || "غير متوفر"}</td>
                        </tr>
                        <tr className="bg-slate-50/50">
                          <td className="px-5 py-3 font-bold text-slate-600">المدينة / الفرع المعتمد</td>
                          <td className="px-5 py-3 font-semibold text-slate-900">{r.city}</td>
                        </tr>
                        <tr>
                          <td className="px-5 py-3 font-bold text-slate-600">كلمة المرور الموحدة المعتمدة</td>
                          <td className="px-5 py-3 font-mono font-bold text-slate-900">{r.password}</td>
                        </tr>
                        {r.notes && (
                          <tr className="bg-slate-50/50">
                            <td className="px-5 py-3 font-bold text-slate-600">ملاحظات وسجل العمل الإداري</td>
                            <td className="px-5 py-3 text-slate-700 leading-relaxed whitespace-pre-wrap">{r.notes}</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()
          ) : (
            (() => {
              const list = printPayload.data as AccountRecord[];
              const totalAmount = list.reduce((sum, r) => {
                const numeric = parseFloat(r.amount.replace(/,/g, ""));
                return isNaN(numeric) ? sum : sum + numeric;
              }, 0);
              
              const statusCounts = list.reduce((acc, r) => {
                acc[r.status] = (acc[r.status] || 0) + 1;
                return acc;
              }, {} as Record<string, number>);

              return (
                <div className="space-y-6">
                  {/* General Stats summary inside PDF */}
                  <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">إجمالي السجلات المشمولة</span>
                      <span className="text-sm font-extrabold text-slate-900">{list.length} حسابات</span>
                    </div>
                    <div className="text-center border-r border-slate-200">
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">مجموع المبالغ المقدرة</span>
                      <span className="text-sm font-extrabold text-emerald-800">{totalAmount.toLocaleString("ar-SA")} ريال</span>
                    </div>
                    <div className="text-center border-r border-slate-200">
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">تفاصيل الحالات</span>
                      <span className="text-[9px] font-bold text-slate-700 block mt-1 truncate">
                        {Object.entries(statusCounts).map(([status, count]) => `${status}: ${count}`).join(" | ")}
                      </span>
                    </div>
                  </div>

                  {/* Main Grid table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-[10px] text-right border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-white font-bold text-xs">
                          <th className="px-2.5 py-2 border-l border-slate-800 text-center w-8">#</th>
                          <th className="px-2.5 py-2 border-l border-slate-800">اسم العميل</th>
                          <th className="px-2.5 py-2 border-l border-slate-800">رقم AnyDesk / الطلب</th>
                          <th className="px-2.5 py-2 border-l border-slate-800">المبلغ</th>
                          <th className="px-2.5 py-2 border-l border-slate-800">صاحب الحساب</th>
                          <th className="px-2.5 py-2 border-l border-slate-800">المودع</th>
                          <th className="px-2.5 py-2 border-l border-slate-800 text-center">المدينة</th>
                          <th className="px-2.5 py-2 text-center">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {list.map((r, idx) => (
                          <tr key={r.id} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/40"}>
                            <td className="px-2.5 py-2 text-center font-bold border-l border-slate-200 text-slate-500">{idx + 1}</td>
                            <td className="px-2.5 py-2 font-bold border-l border-slate-200 text-slate-800">{r.clientName}</td>
                            <td className="px-2.5 py-2 font-mono font-semibold border-l border-slate-200 text-slate-700">{r.orderNumber}</td>
                            <td className="px-2.5 py-2 font-bold border-l border-slate-200 text-emerald-800">{r.amount}</td>
                            <td className="px-2.5 py-2 border-l border-slate-200 text-slate-600 font-medium">{r.accountOwner || "غير متوفر"}</td>
                            <td className="px-2.5 py-2 border-l border-slate-200 text-slate-600">{r.depositor || "غير متوفر"}</td>
                            <td className="px-2.5 py-2 text-center border-l border-slate-200 font-semibold text-slate-700">{r.city}</td>
                            <td className="px-2.5 py-2 text-center font-bold text-slate-800">{r.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()
          )}

          {/* Legal disclaimer */}
          <div className="mt-8 pt-4 border-t border-dashed border-slate-200 text-[9px] text-slate-400 leading-relaxed">
            <p>
              إخلاء مسؤولية: هذا المستند سري للغاية ومخصص فقط للاستخدام الإداري المالي والتحقق من حسابات AnyDesk. يحظر مشاركته خارج القنوات المالية المعتمدة لنظام الأهلي كابيتال. نظام ALSULTAN يخلي مسؤوليته الكاملة عن أي استخدام غير مصرح به لبيانات هذا الكشف.
            </p>
          </div>

          {/* Signature Blocks at bottom of PDF */}
          <div className="mt-14 grid grid-cols-3 gap-6 text-center no-break">
            <div className="space-y-8">
              <span className="text-[10px] font-bold text-slate-500 block">إعداد وتجهيز الموظف المسؤول</span>
              <div className="w-36 mx-auto border-b border-slate-300"></div>
              <span className="text-[9px] text-slate-400 block">التوقيع / الختم</span>
            </div>
            <div className="space-y-8">
              <span className="text-[10px] font-bold text-slate-500 block">تدقيق ومراجعة المشرف المالي</span>
              <div className="w-36 mx-auto border-b border-slate-300"></div>
              <span className="text-[9px] text-slate-400 block">التوقيع / الختم</span>
            </div>
            <div className="space-y-8">
              <span className="text-[10px] font-bold text-slate-500 block">اعتماد الإدارة العامة (ALSULTAN)</span>
              <div className="w-36 mx-auto border-b-2 border-double border-slate-400"></div>
              <span className="text-[9px] text-slate-400 block">الختم الرسمي للمؤسسة</span>
            </div>
          </div>
        </div>
      )}
    </PhoneFrame>
  );
}
