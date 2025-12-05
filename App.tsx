import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  FileSpreadsheet, 
  Download, 
  TrendingUp, 
  Wallet, 
  AlertCircle, 
  Truck
} from 'lucide-react';
import TransactionForm from './components/TransactionForm';
import TransactionTable from './components/TransactionTable';
import StatCard from './components/StatCard';
import { Transaction, EXCEL_HEADERS, BalanceStatus } from './types';
import { formatCurrency, calculateTransaction, calculateCumulativeBalances } from './utils';

// Declare XLSX from global scope (loaded via CDN in index.html)
declare const XLSX: any;

const INITIAL_DATA: Transaction[] = [
  {
    date: '2025-12-05',
    driverName: 'نور محمد',
    vehicleNumber: '4115',
    supervisor: 'محي',
    branchesCount: 50,
    route: 'اسوان',
    custodyAmount: 1000,
    expenses: { fuel: 500, maintenance: 500, scale: 82, tips: 22, trafficFines: 33, roadTolls: 61 },
    cashRepayment: 0
  },
  {
    date: '2025-12-05',
    driverName: 'محمود ابراهيم',
    vehicleNumber: '6163',
    supervisor: 'محي',
    branchesCount: 6,
    route: 'معادي',
    custodyAmount: 1500,
    expenses: { fuel: 300, maintenance: 0, scale: 0, tips: 0, trafficFines: 0, roadTolls: 0 },
    cashRepayment: 0
  },
  {
    date: '2025-12-05',
    driverName: 'شرقاوي شعبان',
    vehicleNumber: '2989',
    supervisor: 'محمود علي',
    branchesCount: 9,
    route: 'معادي',
    custodyAmount: 300,
    expenses: { fuel: 130, maintenance: 0, scale: 0, tips: 0, trafficFines: 0, roadTolls: 0 },
    cashRepayment: 0
  },
  {
    date: '2025-12-05',
    driverName: 'محمود إسماعيل',
    vehicleNumber: '8931',
    supervisor: 'محمود علي',
    branchesCount: 7,
    route: 'الهرم',
    custodyAmount: 200,
    expenses: { fuel: 180, maintenance: 100, scale: 0, tips: 25, trafficFines: 0, roadTolls: 0 },
    cashRepayment: 0
  },
  {
    date: '2025-12-05',
    driverName: 'عمرو عادل',
    vehicleNumber: '6948',
    supervisor: 'محمود علي',
    branchesCount: 7,
    route: 'سان',
    custodyAmount: 0,
    expenses: { fuel: 100, maintenance: 20, scale: 0, tips: 0, trafficFines: 0, roadTolls: 0 },
    cashRepayment: 0
  },
  {
    date: '2025-12-05',
    driverName: 'محمود ربيع',
    vehicleNumber: '3151',
    supervisor: 'محمود علي',
    branchesCount: 13,
    route: 'زايد',
    custodyAmount: 340,
    expenses: { fuel: 340, maintenance: 14, scale: 0, tips: 20, trafficFines: 0, roadTolls: 0 },
    cashRepayment: 0
  },
  {
    date: '2025-12-05',
    driverName: 'مصطفى عبده',
    vehicleNumber: '4129',
    supervisor: 'محمود علي',
    branchesCount: 3,
    route: 'المنيل',
    custodyAmount: 220,
    expenses: { fuel: 200, maintenance: 0, scale: 0, tips: 0, trafficFines: 0, roadTolls: 0 },
    cashRepayment: 0
  },
  {
    date: '2025-12-05',
    driverName: 'محمود ابراهيم',
    vehicleNumber: 'ص',
    supervisor: 'ص',
    branchesCount: 0,
    route: '-',
    custodyAmount: 0,
    expenses: { fuel: 1000, maintenance: 0, scale: 0, tips: 0, trafficFines: 0, roadTolls: 0 },
    cashRepayment: 330
  }
].map(t => calculateTransaction(t as any));

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Load from local storage on mount (optional persistence)
  useEffect(() => {
    const saved = localStorage.getItem('nawlon_transactions');
    if (saved) {
      setTransactions(JSON.parse(saved));
    } else {
      // Load initial data if storage is empty
      setTransactions(INITIAL_DATA);
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('nawlon_transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Compute transactions with cumulative balances dynamically
  // This ensures that if a row is deleted or date changed, all running totals update correctly
  const transactionsWithBalance = useMemo(() => {
    return calculateCumulativeBalances(transactions);
  }, [transactions]);

  const handleSaveTransaction = (transaction: Transaction) => {
    setTransactions(prev => {
      // Check if we are updating an existing transaction
      const exists = prev.some(t => t.id === transaction.id);
      if (exists) {
        return prev.map(t => t.id === transaction.id ? transaction : t);
      }
      // Add new transaction to the END of the list (Append)
      return [...prev, transaction];
    });
    setEditingTransaction(null);
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsFormOpen(true);
  };

  const handleInlineCashUpdate = (id: string, value: number) => {
     setTransactions(prev => prev.map(t => {
       if (t.id === id) {
         // Recalculate transaction logic with new cash repayment value
         return calculateTransaction({
           ...t,
           cashRepayment: value
         });
       }
       return t;
     }));
  };

  const handleDeleteTransaction = (id: string) => {
    if(window.confirm('هل أنت متأكد من حذف هذا السجل؟')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingTransaction(null);
  }

  const handleExportExcel = () => {
    // Use transactionsWithBalance to get the calculated cumulative balance
    const data = transactionsWithBalance.map(t => ({
      [EXCEL_HEADERS[0]]: new Date(t.date), // Convert string to Date object for Excel
      [EXCEL_HEADERS[1]]: t.driverName,
      [EXCEL_HEADERS[2]]: t.vehicleNumber,
      [EXCEL_HEADERS[3]]: t.supervisor,
      [EXCEL_HEADERS[4]]: t.branchesCount,
      [EXCEL_HEADERS[5]]: t.route,
      [EXCEL_HEADERS[6]]: t.custodyAmount,
      // Reordered Expenses
      [EXCEL_HEADERS[7]]: t.expenses.maintenance,
      [EXCEL_HEADERS[8]]: t.expenses.trafficFines,
      [EXCEL_HEADERS[9]]: t.expenses.tips,
      [EXCEL_HEADERS[10]]: t.expenses.fuel,
      [EXCEL_HEADERS[11]]: t.expenses.scale,
      [EXCEL_HEADERS[12]]: t.expenses.roadTolls,
      [EXCEL_HEADERS[13]]: t.totalExpenses,
      [EXCEL_HEADERS[14]]: t.cashRepayment || 0, // Cash is now here
      [EXCEL_HEADERS[15]]: t.netBalance,
      [EXCEL_HEADERS[16]]: t.cumulativeBalance || 0,
      [EXCEL_HEADERS[17]]: t.notes || '', // Notes
    }));

    // Use cellDates: true so SheetJS formats date objects correctly
    const ws = XLSX.utils.json_to_sheet(data, { cellDates: true });
    
    // Optional: Set column widths
    const wscols = [
      { wch: 12 }, // Date
      { wch: 20 }, // Driver
      { wch: 10 }, // Vehicle
      { wch: 10 }, // Supervisor
      { wch: 8 },  // Branches
      { wch: 15 }, // Route
      { wch: 10 }, // Custody
      { wch: 8 },  // Maint
      { wch: 8 },  // Traffic
      { wch: 8 },  // Tips
      { wch: 8 },  // Fuel
      { wch: 8 },  // Scale
      { wch: 8 },  // Tolls
      { wch: 12 }, // Total Exp
      { wch: 10 }, // Cash Repayment
      { wch: 12 }, // Net
      { wch: 12 }, // Cumulative
      { wch: 30 }  // Notes
    ];
    ws['!cols'] = wscols;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, "AbuOmar_Report.xlsx");
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const bstr = evt.target?.result;
        // cellDates: true ensures dates are parsed as Date objects, not serial numbers
        const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
        
        // Simple heuristic to skip header row and parse data
        const parsed: Transaction[] = [];
        data.slice(1).forEach((row: any) => {
           // Skip empty rows if driver name is missing
           if(!row[1]) return;
           
           // Parse date
           let dateStr = new Date().toISOString();
           if (row[0] instanceof Date) {
              dateStr = row[0].toISOString();
           } else if (row[0]) {
              const d = new Date(row[0]);
              if (!isNaN(d.getTime())) {
                dateStr = d.toISOString();
              }
           }

           // Check indices based on Updated EXCEL_HEADERS in types.ts
           // [0]Date, [1]Driver, [2]Vehicle, [3]Super, [4]Branch, [5]Route, [6]Custody
           // [7]Maint, [8]Traffic, [9]Tips, [10]Fuel, [11]Scale, [12]Tolls
           // [13]TotalExp (Calculated anyway), [14]Cash, [15]Net, [16]Cum, [17]Notes
           
           const tr = calculateTransaction({
             date: dateStr,
             driverName: row[1],
             vehicleNumber: row[2],
             supervisor: row[3] || '',
             branchesCount: Number(row[4]) || 0,
             route: row[5],
             custodyAmount: Number(row[6]) || 0,
             // Expenses are now 7-12
             expenses: {
               maintenance: Number(row[7]) || 0,
               trafficFines: Number(row[8]) || 0,
               tips: Number(row[9]) || 0,
               fuel: Number(row[10]) || 0,
               scale: Number(row[11]) || 0,
               roadTolls: Number(row[12]) || 0,
             },
             cashRepayment: Number(row[14]) || 0, // Cash moved to 14
             notes: row[17]
           });
           parsed.push(tr);
        });
        
        // Append imported to existing
        setTransactions(prev => [...prev, ...parsed]);
      };
      reader.readAsBinaryString(file);
    }
  };

  // Stats Calculations
  const stats = useMemo(() => {
    const totalCustody = transactions.reduce((acc, t) => acc + t.custodyAmount, 0);
    const totalExpenses = transactions.reduce((acc, t) => acc + t.totalExpenses, 0);
    
    // Total owed to drivers (Yellow rows)
    const owedToDrivers = transactions
      .filter(t => t.status === BalanceStatus.CREDIT)
      .reduce((acc, t) => acc + t.netBalance, 0);

    // Total owed by drivers (Red rows)
    const owedByDrivers = transactions
      .filter(t => t.status === BalanceStatus.DEBIT)
      .reduce((acc, t) => acc + Math.abs(t.netBalance), 0);

    return { totalCustody, totalExpenses, owedToDrivers, owedByDrivers };
  }, [transactions]);

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Truck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-800">أبو عمر (Abu Omar)</h1>
              <p className="text-xs text-slate-500">نظام إدارة العهد والمصاريف</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 w-full md:w-auto">
            <label className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors text-sm font-medium shadow-sm">
              <FileSpreadsheet className="w-4 h-4" />
              <span>استيراد اكسيل</span>
              <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleImportExcel} />
            </label>
            
            <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium shadow-sm">
              <Download className="w-4 h-4" />
              <span>تصدير تقرير</span>
            </button>
            
            <button onClick={() => { setEditingTransaction(null); setIsFormOpen(true); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-bold shadow-lg shadow-blue-200">
              <Plus className="w-4 h-4" />
              <span>إضافة حركة</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            title="إجمالي العهد المنصرفة" 
            value={formatCurrency(stats.totalCustody)}
            icon={Wallet}
            colorClass="bg-blue-500"
          />
          <StatCard 
            title="إجمالي المصاريف الفعلية" 
            value={formatCurrency(stats.totalExpenses)}
            icon={TrendingUp}
            colorClass="bg-slate-800"
          />
          <StatCard 
            title="للسائقين (دائن)" 
            value={formatCurrency(stats.owedToDrivers)}
            subValue="مستحقات للسائقين من الشركة"
            icon={AlertCircle}
            colorClass="bg-yellow-500"
          />
          <StatCard 
            title="على السائقين (مدين)" 
            value={formatCurrency(stats.owedByDrivers)}
            subValue="مبالغ متبقية مع السائقين"
            icon={AlertCircle}
            colorClass="bg-red-500"
          />
        </div>

        {/* Table Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800 border-r-4 border-blue-500 pr-3">سجل الحركات اليومية</h2>
            <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">{transactions.length} سجل</span>
          </div>
          <TransactionTable 
            transactions={transactionsWithBalance} 
            onDelete={handleDeleteTransaction}
            onEdit={handleEditTransaction}
            onCashUpdate={handleInlineCashUpdate}
          />
        </div>
      </main>

      {/* Modals */}
      {isFormOpen && (
        <TransactionForm 
          initialData={editingTransaction}
          onSave={handleSaveTransaction} 
          onClose={closeForm} 
        />
      )}
    </div>
  );
};

export default App;