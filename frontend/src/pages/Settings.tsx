import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { User, Shield, Moon, Sun, Monitor, LogOut, Trash2, ArrowLeft, ChevronRight } from 'lucide-react';

export default function Settings() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { theme, setTheme } = useThemeStore();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <header className="flex items-center gap-4 mb-8 bg-white dark:bg-neutral-800 rounded-[2.5rem] px-6 py-4 shadow-sm border border-neutral-100 dark:border-neutral-800">
          <Link to="/" className="text-neutral-500 hover:text-indigo-600 transition-colors">
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-xl font-bold tracking-tight">Settings</h1>
        </header>

        {/* Profile Card */}
        <div className="bg-white dark:bg-neutral-800 p-6 rounded-[2rem] shadow-sm mb-8 border border-neutral-100 dark:border-neutral-800 flex items-center gap-4">
          <div className="bg-indigo-100 dark:bg-indigo-900/30 p-4 rounded-full text-indigo-600 dark:text-indigo-400">
            <User size={32} />
          </div>
          <div>
            <h2 className="text-lg font-bold">{user?.name || 'Monetra User'}</h2>
            <p className="text-neutral-500">{user?.email}</p>
          </div>
        </div>

        {/* Settings Groups */}
        <div className="space-y-6">
          
          {/* Preferences */}
          <div>
            <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-2 px-2">Preferences</h3>
            <div className="bg-white dark:bg-neutral-800 rounded-3xl overflow-hidden shadow-sm border border-neutral-100 dark:border-neutral-800">
              <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-100 dark:border-neutral-700">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-neutral-100 dark:bg-neutral-700 rounded-xl text-neutral-600 dark:text-neutral-300">
                    {theme === 'dark' ? <Moon size={20} /> : theme === 'light' ? <Sun size={20} /> : <Monitor size={20} />}
                  </div>
                  <span className="font-medium">Theme Appearance</span>
                </div>
                <div className="flex bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl">
                  <button 
                    onClick={() => setTheme('light')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${theme === 'light' ? 'bg-white dark:bg-neutral-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-neutral-500'}`}
                  >
                    Light
                  </button>
                  <button 
                    onClick={() => setTheme('dark')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${theme === 'dark' ? 'bg-white dark:bg-neutral-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-neutral-500'}`}
                  >
                    Dark
                  </button>
                  <button 
                    onClick={() => setTheme('system')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${theme === 'system' ? 'bg-white dark:bg-neutral-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-neutral-500'}`}
                  >
                    System
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Account */}
          <div>
             <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-2 px-2">Account & Security</h3>
             <div className="bg-white dark:bg-neutral-800 rounded-3xl overflow-hidden shadow-sm border border-neutral-100 dark:border-neutral-800">
                <button className="w-full p-4 flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-700/50 transition-colors border-b border-neutral-100 dark:border-neutral-700">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-neutral-100 dark:bg-neutral-700 rounded-xl text-neutral-600 dark:text-neutral-300">
                       <Shield size={20} />
                    </div>
                    <span className="font-medium">Change Password</span>
                  </div>
                  <ChevronRight size={20} className="text-neutral-400" />
                </button>
                <button 
                  onClick={handleLogout}
                  className="w-full p-4 flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-700/50 transition-colors text-red-600 dark:text-red-500"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-xl">
                       <LogOut size={20} />
                    </div>
                    <span className="font-medium">Sign Out</span>
                  </div>
                </button>
             </div>
          </div>
          
          {/* Danger Zone */}
          <div className="pt-8">
            <button className="w-full p-4 flex items-center justify-center gap-2 rounded-2xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
              <Trash2 size={20} />
              <span className="font-semibold">Delete Account</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
