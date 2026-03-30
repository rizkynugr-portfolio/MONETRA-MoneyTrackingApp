import { useState } from 'react';
import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  onSuccess: () => void;
  onCancel?: () => void;
}

const EXPENSE_CATEGORIES = ['Groceries', 'Rent', 'Subscription', 'Other'];
const INCOME_CATEGORIES = ['Salary', 'Business', 'Other'];

export default function TransactionForm({ onSuccess, onCancel }: Props) {
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const token = useAuthStore((state) => state.token);

  const handleTypeChange = (newType: 'INCOME' | 'EXPENSE') => {
    setType(newType);
    setCategory(newType === 'EXPENSE' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(
        'http://localhost:5001/api/transactions',
        { type, amount: Number(amount), category, description, date },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAmount('');
      setType('EXPENSE');
      setCategory(EXPENSE_CATEGORIES[0]);
      setDescription('');
      onSuccess();
      toast.success('Transaction added successfully!');
    } catch (error) {
      console.error('Failed to add transaction', error);
      toast.error('Failed to add transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-neutral-800 p-6 rounded-2xl shadow-sm border border-neutral-200 dark:border-neutral-700 space-y-4">
      <div className="flex justify-between items-center border-b border-neutral-100 dark:border-neutral-700 pb-3 mb-4">
        <h3 className="text-lg font-semibold">Add Transaction</h3>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors">
            <X size={20} />
          </button>
        )}
      </div>
      
      <div className="flex gap-4 mb-4 bg-neutral-100 dark:bg-neutral-900 p-1 rounded-lg">
        <button
          type="button"
          onClick={() => handleTypeChange('EXPENSE')}
          className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-colors ${type === 'EXPENSE' ? 'bg-white dark:bg-neutral-800 text-red-600 shadow-sm' : 'text-neutral-500'}`}
        >
          Expense
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange('INCOME')}
          className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-colors ${type === 'INCOME' ? 'bg-white dark:bg-neutral-800 text-emerald-600 shadow-sm' : 'text-neutral-500'}`}
        >
          Income
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-neutral-500 mb-1">Amount (Rp)</label>
          <input
            type="number"
            step="1"
            required
            placeholder="0"
            className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-500 mb-1">Date</label>
          <input
            type="date"
            required
            className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-500 mb-1">Category</label>
        <select
          required
          className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {type === 'EXPENSE' 
            ? EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat} className="dark:bg-neutral-800">{cat}</option>)
            : INCOME_CATEGORIES.map(cat => <option key={cat} value={cat} className="dark:bg-neutral-800">{cat}</option>)
          }
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-500 mb-1">Description (Optional)</label>
        <input
          type="text"
          placeholder="Notes about this transaction"
          className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg transition-colors disabled:opacity-50"
      >
        {loading ? 'Saving...' : 'Save Transaction'}
      </button>
    </form>
  );
}
