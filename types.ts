export interface Expenses {
  maintenance: number; // صيانة
  trafficFines: number; // مصالحة مرورية
  tips: number; // اكرامية
  fuel: number; // سولار
  scale: number; // ميزان
  roadTolls: number; // كارتة طريق
}

export interface Transaction {
  id: string;
  date: string;
  driverName: string;
  vehicleNumber: string;
  supervisor: string; // المشرف
  branchesCount: number; // عدد فروع الرحلة
  route: string; // خط السير / فروع الرحلة
  custodyAmount: number; // العهدة (المبلغ المستلم)
  cashRepayment: number; // نقدي (توريد)
  expenses: Expenses;
  totalExpenses: number; // اجمالي المصاريف
  netBalance: number; // صافي الحساب (الفرق)
  cumulativeBalance?: number; // اجمالي الرصيد التراكمي (الحالي + ما سبق)
  status: 'CREDIT' | 'DEBIT' | 'BALANCED'; // له | عليه | خالص
  notes?: string;
}

export enum BalanceStatus {
  CREDIT = 'CREDIT', // Driver is owed money (Yellow)
  DEBIT = 'DEBIT',   // Driver owes money (Red)
  BALANCED = 'BALANCED' // Equal (Green)
}

export const EXCEL_HEADERS = [
  "التاريخ",
  "اسم السائق",
  "رقم السيارة",
  "المشرف",
  "عدد الفروع",
  "خط السير",
  "العهدة",
  "صيانة",
  "مصالحة مرورية",
  "اكرامية",
  "سولار",
  "ميزان",
  "كارتة طريق",
  "اجمالي المصاريف",
  "نقدي (توريد)",
  "صافي الحساب",
  "إجمالي الرصيد (تراكمي)",
  "ملاحظات"
];