import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import TransactionForm from '../components/TransactionForm';
import TransactionList from '../components/TransactionList';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import toast from 'react-hot-toast';
import { Plus, UserCircle, Bell, Eye, EyeOff, ChevronsUp, ChevronsDown } from 'lucide-react';

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);

  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [transactions, setTransactions] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showBalance, setShowBalance] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [sumRes, txRes] = await Promise.all([
        axios.get('http://localhost:5001/api/dashboard/summary', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:5001/api/transactions', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setSummary(sumRes.data);
      setTransactions(txRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data', error);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleExportExcel = useCallback(() => {
    try {
      if (transactions.length === 0) {
        toast.error('No transactions to export.');
        return;
      }

      // Group by Type AND Month-Year
      const grouped: Record<string, any[]>  = {};

      transactions.forEach((t: any) => {
        const dateObj = new Date(t.date);
        const monthName = format(dateObj, 'MMMM yyyy', { locale: idLocale });
        const typeStr = t.type === 'INCOME' ? 'Income' : 'Expense';
        const sheetName = `${typeStr} - ${monthName}`.substring(0, 31); // Ensure max 31 chars

        if (!grouped[sheetName]) {
          grouped[sheetName] = [];
        }
        grouped[sheetName].push(t);
      });

      const wb = XLSX.utils.book_new();

      // For every dynamic group, parse data & append sheet
      Object.keys(grouped).forEach(sheetName => {
        const groupData = grouped[sheetName].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        let runningTotal = 0;
        const mappedData = groupData.map((t: any) => {
          runningTotal += t.amount;
          return {
            'Tanggal': format(new Date(t.date), 'dd/MM/yyyy'),
            'Deskripsi item': t.description || '-',
            'Jenis pembayaran': t.category,
            'Jumlah': t.amount,
            'Total': runningTotal
          };
        });

        const ws = XLSX.utils.json_to_sheet(mappedData);
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
      });

      XLSX.writeFile(wb, `Monetra_Export_${format(new Date(), 'yyyyMMdd')}.xlsx`);
      toast.success('Excel exported successfully!');
    } catch (error) {
      console.error('Export failed', error);
      toast.error('Failed to export Excel.');
    }
  }, [transactions, summary]);

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Pill */}
        <header className="flex justify-between items-center mb-6 bg-white dark:bg-neutral-800 rounded-[2.5rem] px-6 py-4 shadow-sm border border-neutral-100 dark:border-neutral-800">
          <Link to="/settings" title="Settings" className="text-neutral-700 dark:text-neutral-300 hover:text-indigo-600 transition-colors">
            <UserCircle size={28} />
          </Link>
          <span className="text-lg font-medium text-neutral-800 dark:text-neutral-200">
            Hello, {user?.name || 'user'}
          </span>
          <Link to="/notifications" className="text-neutral-700 dark:text-neutral-300 hover:text-indigo-600 transition-colors relative">
            <Bell size={24} />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 border-2 border-white dark:border-neutral-800"></span>
            </span>
          </Link>
        </header>

        <div className="hidden md:flex justify-end mb-4">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Plus size={18} />
            Add Transaction
          </button>
        </div>

        {/* Balance Card */}
        <div className="bg-[#2a5cca] text-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] shadow-xl shadow-blue-900/10 dark:shadow-none mb-8 relative overflow-hidden">
          <div className="flex items-center gap-2 mb-2 opacity-90">
            <span className="text-sm md:text-base font-medium">Total Saldo</span>
            <button onClick={() => setShowBalance(!showBalance)} className="hover:text-neutral-200 transition-colors">
              {showBalance ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-wide">
            {showBalance 
              ? `Rp. ${summary.balance.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
              : 'Rp. ••••••••••'}
          </h1>
        </div>

        {/* Income and Expenses Row */}
        <div className="flex items-start justify-center gap-8 mb-10 px-4">
          <div className="flex flex-col items-center flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-emerald-500 font-medium">Income</span>
              <ChevronsUp className="text-emerald-500" size={20} />
            </div>
            <span className="font-bold text-neutral-900 dark:text-white">Rp. {summary.totalIncome.toLocaleString('id-ID')}</span>
          </div>

          <div className="h-10 w-px bg-neutral-300 dark:bg-neutral-700 mt-1"></div>

          <div className="flex flex-col items-center flex-1">
            <div className="flex items-center gap-2 mb-1">
              <ChevronsDown className="text-red-500" size={20} />
              <span className="text-red-500 font-medium">Expenses</span>
            </div>
            <span className="font-bold text-neutral-900 dark:text-white">Rp. {summary.totalExpense.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="w-full">
          <TransactionList transactions={transactions} onDelete={fetchData} onExport={handleExportExcel} />
        </div>

      </div>

      {/* Floating Action Button (Mobile) */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="md:hidden fixed bottom-6 right-6 p-4 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 active:scale-95 transition-all z-40"
      >
        <Plus size={24} />
      </button>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div 
            className="fixed inset-0" 
            onClick={() => setIsModalOpen(false)}
          ></div>
          <div className="w-full max-w-md relative z-10">
            <TransactionForm 
              onSuccess={() => {
                setIsModalOpen(false);
                fetchData();
              }}
              onCancel={() => setIsModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
