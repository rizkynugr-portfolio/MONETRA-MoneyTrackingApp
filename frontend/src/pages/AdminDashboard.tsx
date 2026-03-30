import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import { Shield, Trash2, Edit2, LogOut, UserCircle, X, Search, Users, Target, UserPlus, Database, Menu } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function AdminDashboard() {
  const { token, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'registry' | 'register'>('registry');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out from Admin Command');
  };

  const navItems = [
    { id: 'registry', icon: Database, label: 'User Directory' },
    { id: 'register', icon: UserPlus, label: 'Register Desk' },
  ];

  return (
    <div className="min-h-screen flex flex-col pt-16 md:pt-0 md:flex-row bg-[#f3f4f6] dark:bg-neutral-900">
      
      {/* Mobile Nav Toggle */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-neutral-900 dark:bg-black text-white px-4 flex justify-between items-center z-50">
        <div className="flex items-center gap-2 font-bold">
           <Shield size={20} className="text-red-500" /> Monetra Admin
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2">
           <Menu size={24} />
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-neutral-900 dark:bg-black text-white z-40 transform transition-transform duration-300 ease-in-out md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
        <div className="p-6">
           <div className="flex items-center gap-3 text-red-500 mb-8 mt-4">
             <Shield size={32} />
             <h1 className="text-2xl font-black tracking-tight text-white">COMMAND</h1>
           </div>
           
           <div className="mb-8 p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-3">
              <UserCircle className="text-neutral-400" size={32} />
              <div className="overflow-hidden">
                 <p className="font-bold text-sm truncate">{user?.name}</p>
                 <p className="text-xs text-red-400 font-bold uppercase tracking-wider text-[10px] mt-1">Master Admin</p>
              </div>
           </div>

           <nav className="space-y-2">
             <p className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-4 px-2">System Pages</p>
             {navItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id as any); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${activeTab === item.id ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' : 'text-neutral-400 hover:bg-white/5 hover:text-white'}`}
                >
                  <item.icon size={20} />
                  {item.label}
                </button>
             ))}
           </nav>
        </div>

        <div className="mt-auto p-6">
           <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-neutral-400 hover:bg-red-500/10 hover:text-red-500">
             <LogOut size={20} />
             Emergency Exit
           </button>
        </div>
      </aside>

      {/* Main Content Render Area */}
      <main className="flex-1 p-4 md:p-8 w-full max-w-[100vw] overflow-x-hidden">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'registry' && <UserRegistry token={token!} user={user!} onAddClick={() => setActiveTab('register')} />}
          {activeTab === 'register' && <RegistrationTab token={token!} onBack={() => setActiveTab('registry')} />}
        </div>
      </main>

    </div>
  );
}

function UserRegistry({ token, user, onAddClick }: { token: string, user: any, onAddClick: () => void }) {
  const [users, setUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (error) {
      toast.error('Could not load users database');
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDelete = async (id: string) => {
    if (id === user?.id) {
       toast.error('Cannot delete own account!');
       return;
    }
    if (!confirm('Are you absolutely sure you want to delete this user? ALL TRANSACTIONS WILL BE WIPED.')) return;
    try {
      await axios.delete(`http://localhost:5001/api/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User eradicated successfully');
      fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter((u: any) =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUsers = users.length;
  const totalAdmins = users.filter((u: any) => u.role === 'ADMIN').length;
  const totalStandards = users.filter((u: any) => u.role === 'USER').length;

  return (
    <div className="animate-in fade-in duration-300">
      <header className="mb-8">
        <h2 className="text-3xl font-black text-neutral-900 dark:text-white">Active Database</h2>
        <p className="text-neutral-500 mt-1">Supervise and manage all members globally.</p>
      </header>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-neutral-800 p-6 rounded-[2rem] shadow-sm border border-neutral-100 dark:border-neutral-800 transition-all hover:-translate-y-1">
           <div className="flex gap-4 items-center mb-3">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full">
                 <Users size={24} />
              </div>
              <h3 className="font-semibold text-neutral-500">Total Origin Accounts</h3>
           </div>
           <p className="text-4xl font-black bg-gradient-to-br from-neutral-800 to-neutral-500 dark:from-white dark:to-neutral-400 bg-clip-text text-transparent">{totalUsers}</p>
        </div>
        <div className="bg-white dark:bg-neutral-800 p-6 rounded-[2rem] shadow-sm border border-neutral-100 dark:border-neutral-800 transition-all hover:-translate-y-1">
           <div className="flex gap-4 items-center mb-3">
              <div className="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full">
                 <Shield size={24} />
              </div>
              <h3 className="font-semibold text-neutral-500">Administrator Ranks</h3>
           </div>
           <p className="text-4xl font-black text-red-600 dark:text-red-400">{totalAdmins}</p>
        </div>
        <div className="bg-white dark:bg-neutral-800 p-6 rounded-[2rem] shadow-sm border border-neutral-100 dark:border-neutral-800 transition-all hover:-translate-y-1">
           <div className="flex gap-4 items-center mb-3">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full">
                 <Target size={24} />
              </div>
              <h3 className="font-semibold text-neutral-500">Standard Population</h3>
           </div>
           <p className="text-4xl font-black text-emerald-600 dark:text-emerald-400">{totalStandards}</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
          <input 
            type="text" 
            placeholder="Live search by name, email, or role..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-neutral-800 border-2 border-transparent dark:border-neutral-700/50 shadow-sm focus:border-indigo-500 dark:focus:border-indigo-500 focus:outline-none rounded-xl py-3 pl-12 pr-4 transition-all" 
          />
        </div>
        <button 
          onClick={onAddClick}
          className="md:hidden flex items-center justify-center gap-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-6 py-3 rounded-xl font-bold shadow-sm"
        >
          <UserPlus size={18} /> Add User
        </button>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="bg-white dark:bg-neutral-800 p-16 text-center rounded-[2.5rem] border border-neutral-100 dark:border-neutral-800 flex flex-col items-center">
           <div className="p-4 bg-neutral-50 dark:bg-neutral-700/50 rounded-full mb-6 relative">
               <div className="absolute inset-0 bg-indigo-500/10 blur-xl rounded-full"></div>
               <Search size={48} className="text-neutral-300 dark:text-neutral-500 relative z-10" />
           </div>
           <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-200 mb-2">Target missing</h3>
           <p className="text-neutral-500 max-w-sm">No matches found for <span className="font-bold">"{searchQuery}"</span>.</p>
           <button onClick={() => setSearchQuery('')} className="mt-6 text-sm font-bold text-indigo-600 dark:text-indigo-400">Clear Search</button>
        </div>
      ) : (
        <div className="bg-white dark:bg-neutral-800 rounded-[2rem] shadow-sm border border-neutral-100 dark:border-neutral-800 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-100 dark:border-neutral-700 text-xs font-bold text-neutral-500 uppercase tracking-widest bg-neutral-50/50 dark:bg-neutral-900/30">
                <th className="p-5 pl-6">Core Identity</th>
                <th className="p-5">Security Clearance</th>
                <th className="p-5">Registration Code</th>
                <th className="p-5 pr-6 text-right">Overrides</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-700/50">
              {filteredUsers.map(u => (
                <tr key={u.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-700/30 transition-colors">
                  <td className="p-5 pl-6">
                    <div className="flex items-center gap-4">
                       <UserCircle className="text-neutral-300 dark:text-neutral-600" size={36} />
                       <div>
                         <p className="font-bold text-neutral-900 dark:text-neutral-100">{u.name}</p>
                         <p className="text-xs font-medium text-neutral-500">{u.email}</p>
                       </div>
                    </div>
                  </td>
                  <td className="p-5">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full border ${u.role === 'ADMIN' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/50' : 'bg-neutral-50 text-neutral-700 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700'}`}>
                       {u.role}
                    </span>
                  </td>
                  <td className="p-5 text-sm font-medium text-neutral-500 dark:text-neutral-400">
                    {format(new Date(u.createdAt), 'dd MMM yyyy, HH:mm')}
                  </td>
                  <td className="p-5 pr-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => { setEditingUser(u); setIsModalOpen(true); }} className="p-2.5 bg-neutral-50 hover:bg-indigo-50 text-neutral-400 hover:text-indigo-600 dark:bg-neutral-800 dark:hover:bg-neutral-700 rounded-xl transition-all">
                        <Edit2 size={18} />
                      </button>
                      {u.id !== user?.id && (
                        <button onClick={() => handleDelete(u.id)} className="p-2.5 bg-neutral-50 hover:bg-red-50 text-neutral-400 hover:text-red-600 dark:bg-neutral-800 dark:hover:bg-red-900/30 rounded-xl transition-all">
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal (Only for editing, registering moved to Registration Desk) */}
      {isModalOpen && (
        <UserFormModal 
          user={editingUser} 
          onClose={() => setIsModalOpen(false)} 
          onRefresh={fetchUsers} 
          token={token!}
        />
      )}
    </div>
  );
}

// Full page component for registering new users
function RegistrationTab({ token, onBack }: { token: string, onBack: () => void }) {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'USER' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!formData.password) {
        toast.error('Initialization requires a secure password');
        setLoading(false); return;
      }
      await axios.post('http://localhost:5001/api/admin/users', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('New user identity successfully registered');
      setFormData({ name: '', email: '', password: '', role: 'USER' });
      // Take them back to registry so they can see the user
      onBack();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Validation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto mt-4 md:mt-12">
      <div className="bg-white dark:bg-neutral-800 rounded-[2.5rem] shadow-xl p-8 md:p-12 border border-neutral-100 dark:border-neutral-800">
         <div className="flex justify-center mb-8">
            <div className="p-5 bg-neutral-50 dark:bg-neutral-900 rounded-full border border-neutral-100 dark:border-neutral-800">
               <UserPlus size={40} className="text-indigo-600 dark:text-indigo-400" />
            </div>
         </div>
         <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-neutral-900 dark:text-white mb-2">Registration Desk</h2>
            <p className="text-neutral-500">Provide credentials to initialize a new systemic identity.</p>
         </div>

         <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-neutral-700 dark:text-neutral-300 mb-2">Legal/Full Name</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. John Doe" className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-neutral-900 dark:text-white rounded-2xl py-3.5 px-4 font-medium transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold text-neutral-700 dark:text-neutral-300 mb-2">Clearance Role</label>
                <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-neutral-900 dark:text-white rounded-2xl py-3.5 px-4 font-medium appearance-none transition-all">
                   <option value="USER">Standard User</option>
                   <option value="ADMIN">Master Administrator</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-neutral-700 dark:text-neutral-300 mb-2">Email Address</label>
              <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="employee@monetra.com" className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-neutral-900 dark:text-white rounded-2xl py-3.5 px-4 font-medium transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-neutral-700 dark:text-neutral-300 mb-2">Secure Passcode</label>
              <input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} placeholder="At least 6 characters" className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-neutral-900 dark:text-white rounded-2xl py-3.5 px-4 font-medium transition-all" />
            </div>

            <button disabled={loading} type="submit" className="w-full !mt-10 flex items-center justify-center gap-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 py-4 rounded-2xl font-black text-lg hover:-translate-y-1 transition-transform disabled:opacity-50 disabled:hover:translate-y-0 shadow-xl shadow-neutral-900/20 dark:shadow-white/10">
              <Shield size={20} />
              {loading ? 'Initializing Interface...' : 'Authorize Registration'}
            </button>
         </form>
      </div>
    </div>
  );
}

// Simplified modal exclusively for editing existing users (triggered from the registry grid)
function UserFormModal({ user, onClose, onRefresh, token }: { user: any, onClose: () => void, onRefresh: () => void, token: string }) {
  const [formData, setFormData] = useState({ name: user.name, email: user.email, password: '', role: user.role });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
       await axios.put(`http://localhost:5001/api/admin/users/${user.id}`, formData, {
         headers: { Authorization: `Bearer ${token}` }
       });
       toast.success('Identity override successful');
       onRefresh();
       onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Validation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose}></div>
      <div className="w-full max-w-sm bg-white dark:bg-neutral-900 rounded-[2.5rem] p-8 relative z-10 shadow-2xl border border-neutral-100 dark:border-neutral-800">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-black bg-gradient-to-br from-neutral-800 to-neutral-500 dark:from-white dark:to-neutral-400 bg-clip-text text-transparent">
            Edit Identity
          </h2>
          <button onClick={onClose} className="p-2.5 text-neutral-400 hover:text-neutral-800 dark:hover:text-white transition-colors bg-neutral-100 dark:bg-neutral-800 rounded-full">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
           <div>
             <label className="block text-sm font-bold mb-2">Full Name</label>
             <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium" />
           </div>
           <div>
             <label className="block text-sm font-bold mb-2">Clearance Role</label>
             <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium appearance-none">
                <option value="USER">Standard User</option>
                <option value="ADMIN">God Mode (Admin)</option>
             </select>
           </div>
           <div>
             <label className="block text-sm font-bold mb-2">Email Identity</label>
             <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium" />
           </div>
           <div>
              <label className="block text-sm font-bold mb-2">
                 New Password <span className="text-xs font-normal text-neutral-400">(Blank to keep)</span>
              </label>
              <input type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium" />
           </div>

           <button disabled={loading} type="submit" className="w-full !mt-8 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 py-3.5 rounded-xl font-black hover:-translate-y-1 transition-transform">
             {loading ? 'Processing...' : 'Override Entry'}
           </button>
        </form>
      </div>
    </div>
  );
}
