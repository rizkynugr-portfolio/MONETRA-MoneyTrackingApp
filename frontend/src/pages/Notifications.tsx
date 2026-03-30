import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bell, Info, AlertTriangle, CheckCircle, TrendingDown, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

type NotificationType = 'success' | 'warning' | 'info' | 'expense' | 'income';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  date: string;
  isRead: boolean;
}

const DUMMY_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    title: 'Welcome to Monetra!',
    message: 'Thanks for exploring the app. Start by adding your first transaction.',
    type: 'info',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    isRead: false,
  },
  {
    id: 'n2',
    title: 'High Spending Alert',
    message: 'You have spent over Rp. 5.000.000 on Shopping this month.',
    type: 'warning',
    date: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    isRead: false,
  },
  {
    id: 'n3',
    title: 'Income Received',
    message: 'Yay! You just recorded a new income of Rp. 10.000.000.',
    type: 'success',
    date: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    isRead: true,
  }
];

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>(DUMMY_NOTIFICATIONS);

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const getIcon = (type: NotificationType) => {
    switch(type) {
      case 'success': return <CheckCircle className="text-emerald-500" size={24} />;
      case 'warning': return <AlertTriangle className="text-amber-500" size={24} />;
      case 'info': return <Info className="text-blue-500" size={24} />;
      case 'expense': return <TrendingDown className="text-red-500" size={24} />;
      case 'income': return <TrendingUp className="text-emerald-500" size={24} />;
      default: return <Bell className="text-indigo-500" size={24} />;
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <header className="flex items-center justify-between gap-4 mb-8 bg-white dark:bg-neutral-800 rounded-[2.5rem] px-6 py-4 shadow-sm border border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-neutral-500 hover:text-indigo-600 transition-colors">
              <ArrowLeft size={24} />
            </Link>
            <h1 className="text-xl font-bold tracking-tight">Notifications</h1>
          </div>
          {unreadCount > 0 && (
            <button 
              onClick={handleMarkAllAsRead}
              className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Mark all as read
            </button>
          )}
        </header>

        <div className="space-y-4">
          {notifications.length === 0 ? (
             <div className="flex flex-col items-center justify-center p-12 text-center bg-white dark:bg-neutral-800 rounded-[2rem] border border-neutral-100 dark:border-neutral-800">
                <Bell size={48} className="text-neutral-300 dark:text-neutral-600 mb-4" />
                <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-200">All caught up!</h3>
                <p className="text-neutral-500">You have no new notifications.</p>
             </div>
          ) : (
            notifications.map(notification => (
              <div 
                key={notification.id} 
                className={`relative p-5 rounded-[1.5rem] flex gap-4 transition-colors ${notification.isRead ? 'bg-white dark:bg-neutral-800 border border-neutral-100 dark:border-neutral-800' : 'bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/30'}`}
              >
                {!notification.isRead && (
                  <span className="absolute top-5 right-5 w-2.5 h-2.5 bg-indigo-600 rounded-full"></span>
                )}
                
                <div className="shrink-0 mt-1">
                  {getIcon(notification.type)}
                </div>
                <div className="flex-1 pr-6">
                  <h3 className={`font-semibold ${notification.isRead ? 'text-neutral-800 dark:text-neutral-200' : 'text-indigo-950 dark:text-indigo-100'}`}>
                    {notification.title}
                  </h3>
                  <p className={`text-sm mt-1 leading-relaxed ${notification.isRead ? 'text-neutral-500 dark:text-neutral-400' : 'text-indigo-800 dark:text-indigo-300'}`}>
                    {notification.message}
                  </p>
                  <p className="text-xs text-neutral-400 mt-3 font-medium">
                    {formatDistanceToNow(new Date(notification.date), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
        
      </div>
    </div>
  );
}
