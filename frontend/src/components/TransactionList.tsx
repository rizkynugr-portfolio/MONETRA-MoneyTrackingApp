import { format } from 'date-fns';
import { TrendingUp, TrendingDown, Trash2, Download } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import toast from 'react-hot-toast';

interface Transaction {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category: string;
  description: string;
  date: string;
}

interface Props {
  transactions: Transaction[];
  onDelete: () => void;
  onExport?: () => void;
}

export default function TransactionList({ transactions, onDelete, onExport }: Props) {
  const token = useAuthStore((state) => state.token);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this transaction?')) return;
    try {
      await axios.delete(`http://localhost:5001/api/transactions/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onDelete();
      toast.success('Transaction deleted!');
    } catch (error) {
      console.error('Failed to delete', error);
      toast.error('Failed to delete transaction');
    }
  };

  if (transactions.length === 0) {
    return (
      <div className="bg-white dark:bg-neutral-800 p-8 rounded-2xl text-center shadow-sm border border-neutral-200 dark:border-neutral-700">
        <p className="text-neutral-500">No transactions recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-sm border border-neutral-200 dark:border-neutral-700 overflow-hidden">
      <div className="p-4 border-b border-neutral-100 dark:border-neutral-700 flex justify-between items-center">
        <h3 className="font-semibold text-lg">Recent Transactions</h3>
        {onExport && (
          <button 
            onClick={onExport}
            className="flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/20 px-3 py-1.5 rounded-lg transition-colors"
          >
            <Download size={16} />
            Export
          </button>
        )}
      </div>
      <div className="divide-y divide-neutral-100 dark:divide-neutral-700">
        {transactions.map((tx) => (
          <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-700/50 transition-colors group gap-2">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className={`p-2 rounded-full shrink-0 ${tx.type === 'INCOME' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
                {tx.type === 'INCOME' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{tx.category}</p>
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <span className="shrink-0">{format(new Date(tx.date), 'MMM dd, yyyy')}</span>
                  {tx.description && (
                    <>
                      <span className="shrink-0">•</span>
                      <span className="truncate">{tx.description}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3 shrink-0">
              <span className={`font-semibold ${tx.type === 'INCOME' ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-900 dark:text-white'}`}>
                {tx.type === 'INCOME' ? '+' : '-'}&nbsp;Rp. {tx.amount.toLocaleString('id-ID')}
              </span>
              <button 
                onClick={() => handleDelete(tx.id)}
                className="text-neutral-400 hover:text-red-500 opacity-0 group-hover:opacity-100 lg:opacity-0 max-lg:opacity-100 transition-opacity"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
