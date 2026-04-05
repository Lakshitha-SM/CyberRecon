import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Trash2, Shield, Mail, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { userAPI } from '../services/api';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'viewer' });

    const fetchUsers = async () => {
        try {
            const { data } = await userAPI.getUsers();
            setUsers(data);
        } catch (err) {
            setError('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        setError('');
        setSuccess('');

        try {
            await userAPI.createUser(form);
            setSuccess('User created successfully');
            setForm({ name: '', email: '', password: '', role: 'viewer' });
            fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create user');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        
        setActionLoading(true);
        try {
            await userAPI.deleteUser(id);
            setSuccess('User deleted');
            fetchUsers();
        } catch (err) {
            setError('Failed to delete user');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-full">
            <Loader2 className="text-cyan-500 animate-spin w-10 h-10" />
        </div>
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-full">
            <header className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                    <Users className="text-cyan-400 w-8 h-8" />
                    <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase">User <span className="text-cyan-400">Management</span></h1>
                </div>
                <p className="text-slate-500 font-mono text-xs uppercase tracking-widest">Administrative Control Panel - Security Clearance L5</p>
            </header>

            {(error || success) && (
                <div className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-bold ${error ? 'bg-red-500/10 border-red-500/50 text-red-500' : 'bg-green-500/10 border-green-500/50 text-green-500'}`}>
                    {error ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                    {error || success}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Create User Form */}
                <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2 italic">
                        <UserPlus size={18} className="text-cyan-500" />
                        PROVISION OPERATIVE
                    </h2>
                    <form onSubmit={handleCreateUser} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Alias</label>
                            <input 
                                type="text" 
                                required 
                                value={form.name}
                                onChange={(e) => setForm({...form, name: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-white focus:border-cyan-500 outline-none text-sm font-mono"
                                placeholder="OPERATIVE_NAME"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Email Vector</label>
                            <input 
                                type="email" 
                                required 
                                value={form.email}
                                onChange={(e) => setForm({...form, email: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-white focus:border-cyan-500 outline-none text-sm font-mono"
                                placeholder="EMAIL@RECON.SYS"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Access Key</label>
                            <input 
                                type="password" 
                                required 
                                value={form.password}
                                onChange={(e) => setForm({...form, password: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-white focus:border-cyan-500 outline-none text-sm font-mono"
                                placeholder="••••••••"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Clearance Role</label>
                            <select 
                                value={form.role}
                                onChange={(e) => setForm({...form, role: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-white focus:border-cyan-500 outline-none text-sm font-mono"
                            >
                                <option value="viewer">VIEWER (L1)</option>
                                <option value="analyst">ANALYST (L3)</option>
                                <option value="admin">ADMIN (L5)</option>
                            </select>
                        </div>
                        <button 
                            type="submit" 
                            disabled={actionLoading}
                            className="w-full py-3 bg-cyan-600 text-slate-950 font-black rounded-lg hover:bg-cyan-500 transition-all uppercase tracking-widest text-xs mt-2 disabled:opacity-50"
                        >
                            {actionLoading ? <Loader2 size={16} className="animate-spin inline mr-2"/> : 'AUTHORIZE ACCESS'}
                        </button>
                    </form>
                </div>

                {/* User List */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                    <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                        <h2 className="text-xl font-bold text-white italic">OPERATIVE ROSTER</h2>
                        <span className="bg-slate-800 text-cyan-400 text-[10px] px-2 py-1 rounded font-mono uppercase tracking-widest">
                            {users.length} TOTAL SENSORS
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-950/50 text-slate-500 text-[10px] uppercase tracking-[0.2em]">
                                <tr>
                                    <th className="px-6 py-4 font-black">Operative</th>
                                    <th className="px-6 py-4 font-black">Clearance</th>
                                    <th className="px-6 py-4 font-black text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {users.map((u) => (
                                    <tr key={u._id} className="hover:bg-slate-800/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center border border-slate-700">
                                                    <Mail size={16} className="text-slate-500" />
                                                </div>
                                                <div>
                                                    <div className="text-white font-bold text-sm tracking-tight">{u.name}</div>
                                                    <div className="text-slate-500 text-[10px] font-mono">{u.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border ${
                                                u.role === 'admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/30' : 
                                                u.role === 'analyst' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' : 
                                                'bg-slate-500/10 text-slate-400 border-slate-500/30'
                                            }`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => handleDeleteUser(u._id)}
                                                disabled={actionLoading}
                                                className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;
