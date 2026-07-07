export interface AccountRecord {
  id: string;
  clientName: string;       // اسم العميل / الحساب
  amount: string;           // المبلغ
  orderNumber: string;      // رقم الطلب / AnyDesk ID
  status: AccountStatus;    // حالة الحساب (الحالة)
  accountOwner: string;     // اسم صاحب الحساب
  depositor: string;        // المودع
  city: string;             // مدينة الحساب
  password: string;         // كلمة المرور الموحدة
  notes?: string;           // ملاحظات إضافية
  createdAt: string;
  updatedAt: string;
}

export type AccountStatus = string;

export const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  "شغال": { bg: "bg-emerald-50 text-emerald-700", border: "border-emerald-200", text: "text-emerald-700" },
  "شغل": { bg: "bg-emerald-50 text-emerald-700", border: "border-emerald-200", text: "text-emerald-700" },
  "مجمد": { bg: "bg-cyan-50 text-cyan-700", border: "border-cyan-200", text: "text-cyan-700" },
  "موقف": { bg: "bg-rose-50 text-rose-700", border: "border-rose-200", text: "text-rose-700" },
  "موقف مننا": { bg: "bg-red-50 text-red-700", border: "border-red-200", text: "text-red-700" },
  "اليوز موقف": { bg: "bg-orange-50 text-orange-700", border: "border-orange-200", text: "text-orange-700" },
  "سحب الشريحة": { bg: "bg-zinc-50 text-zinc-700", border: "border-zinc-200", text: "text-zinc-700" },
  "سحب الشريحه": { bg: "bg-zinc-50 text-zinc-700", border: "border-zinc-200", text: "text-zinc-700" },
  "الحد150 الف": { bg: "bg-violet-50 text-violet-700", border: "border-violet-200", text: "text-violet-700" },
  "اتكلت": { bg: "bg-amber-50 text-amber-700", border: "border-amber-200", text: "text-amber-700" },
  "أبو عبده": { bg: "bg-teal-50 text-teal-700", border: "border-teal-200", text: "text-teal-700" },
  "موقف مؤقتا": { bg: "bg-amber-50 text-amber-700", border: "border-amber-200", text: "text-amber-700" },
  "متجاوز": { bg: "bg-indigo-50 text-indigo-700", border: "border-indigo-200", text: "text-indigo-700" },
};

export const CITIES = [
  "جده",
  "الرياض",
  "الدمام",
  "القصيم",
  "جيزان",
  "خميس مشيط",
  "الطائف",
  "المدينة المنورة",
  "مكة المكرمة",
  "أخرى"
];
