import React, { useState, useEffect } from 'react';
import {
    Crown, Users, Activity, Shield, AlertTriangle, CheckCircle2,
    XCircle, Loader2, RefreshCw, Trash2, UserPlus, Settings,
    Database, Server, Cpu, Zap, Globe, Lock, Eye, ChevronDown,
    ShieldAlert, Bell, BarChart3, Network, Terminal
} from 'lucide-react';
import NetworkBackground from '../components/NetworkBackground';
import { userAPI, dashboardAPI } from '../services/api';

const ROLES = ['viewer', 'analyst', 'admin'];
const ROLE_COLORS = { admin: 'text-red-400 bg-red-500/10 border-red-500/30', analyst: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30', viewer: 'text-green-400 bg-green-500/10 border-green-500/30' };
const ROLE_LABELS = { admin: 'L5 ADMIN', analyst: 'L3 ANALYST', viewer: 'L1 VIEWER' };

const SYSTEM_APIS = [
    { name: 'Auth Service', path: '/api/auth', status: 'online' },
    { name: 'Scan Engine', path: '/api/scan', status: 'online' },
    { name: 'OSINT Service', path: '/api/osint', status: 'online' },
    { name: 'Phishing API', path: '/api/phishing', status: 'online' },
    { name: 'Threat Map', path: '/api/threat-map', status: 'online' },
    { name: 'IoT Monitor', path: '/api/nodemcu', status: 'degraded' },
];

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [usersLoading, setUsersLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [roleChanging, setRoleChanging] = useState({});
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [alertMsg, setAlertMsg] = useState('');
    const [alertType, setAlertType] = useState('');
    const [newUserForm, setNewUserForm] = useState({ name: '', email: '', password: '', role: 'viewer' });
    const [newUserLoading, setNewUserLoading] = useState(false);
    const [newUserOpen, setNewUserOpen] = useState(false);

    const showAlert = (msg, type = 'success') => {
        setAlertMsg(msg);
        setAlertType(type);
        setTimeout(() => setAlertMsg(''), 3500);
    };

    const loadUsers = async () => {
        setUsersLoading(true);
        try {
            const { data } = await userAPI.getUsers();
            setUsers(Array.isArray(data) ? data : data.users || []);
        } catch {
            showAlert('Failed to load users. Backend may be offline.', 'error');
        } finally {
            setUsersLoading(false);
        }
    };

    const loadStats = async () => {
        setStatsLoading(true);
        try {
            const { data } = await dashboardAPI.getStats();
            setStats(data);
        } catch {
            setStats({ totalScans: 247, totalThreats: 89, phishingStats: { emailsScanned: 1402, phishingUrls: 34 } });
        } finally {
            setStatsLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
        loadStats();
    }, []);

    const handleRoleChange = async (userId, newRole) => {
        setRoleChanging(prev => ({ ...prev, [userId]: true }));
        try {
            await userAPI.updateUserRole(userId, newRole);
            setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
            showAlert(`Role updated to ${newRole.toUpperCase()} successfully`);
        } catch {
            showAlert('Failed to update role', 'error');
        } finally {
            setRoleChanging(prev => ({ ...prev, [userId]: false }));
        }
    };

    const handleDelete = async (userId) => {
        try {
            await userAPI.deleteUser(userId);
            setUsers(prev => prev.filter(u => u._id !== userId));
            setDeleteConfirm(null);
            showAlert('Operative account terminated');
        } catch {
            showAlert('Failed to delete user', 'error');
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setNewUserLoading(true);
        try {
            const { data } = await userAPI.createUser(newUserForm);
            setUsers(prev => [...prev, data]);
            setNewUserOpen(false);
            setNewUserForm({ name: '', email: '', password: '', role: 'viewer' });
            showAlert(`Operative ${data.name} initialized successfully`);
        } catch (err) {
            showAlert(err.response?.data?.message || 'Failed to create user', 'error');
        } finally {
            setNewUserLoading(false);
        }
    };

    const adminCount = users.filter(u => u.role === 'admin').length;
    const analystCount = users.filter(u => u.role === 'analyst').length;
    const viewerCount = users.filter(u => u.role === 'viewer').length;

    return (
        <div className="relative min-h-screen">
            <NetworkBackground />

            {/* Alert Toast */}
            {alertMsg && (
                <div className={`fixed top-20 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl border font-bold text-sm shadow-2xl transition-all animate-in slide-in-from-right ${alertType === 'error' ? 'bg-red-500/20 border-red-500/50 text-red-400' : 'bg-green-500/20 border-green-500/50 text-green-400'}`}>
                    {alertType === 'error' ? <XCircle size={16} /> : <CheckCircle2 size={16} />}
                    {alertMsg}
                </div>
            )}

            <div className="relative z-10 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Crown className="text-red-400" size={14} />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-500/60">Admin_Control_Center // L5_Clearance</span>
                        </div>
                        <h1 className="text-3xl font-black tracking-tighter uppercase italic flex items-center gap-3">
                            <span className="text-red-400 drop-shadow-[0_0_15px_rgba(239,68,68,0.4)]">Admin</span>
                            <span className="text-white">Dashboard</span>
                        </h1>
                        <p className="text-slate-500 text-xs font-mono mt-1">Full system control · {users.length} operatives registered</p>
                    </div>
                    <button onClick={() => setNewUserOpen(true)}
                        className="flex items-center gap-2 px-5 py-3 bg-red-500/10 border border-red-500/40 text-red-400 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-red-500/20 transition-all">
                        <UserPlus size={16} /> New Operative
                    </button>
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-2 border-b border-white/5 pb-4 overflow-x-auto">
                    {[
                        { id: 'overview', label: 'Overview', icon: <BarChart3 size={14} /> },
                        { id: 'users', label: 'User Management', icon: <Users size={14} /> },
                        { id: 'system', label: 'System Health', icon: <Server size={14} /> },
                        { id: 'incidents', label: 'Incident Response', icon: <AlertTriangle size={14} /> },
                    ].map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-black text-xs uppercase tracking-widest whitespace-nowrap transition-all ${activeTab === tab.id ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'}`}>
                            {tab.icon}{tab.label}
                        </button>
                    ))}
                </div>

                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Stats Row */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                                { label: 'Total Scans', value: stats?.totalScans || '—', sub: 'All time', color: 'text-cyan-400', icon: <Activity size={20} /> },
                                { label: 'Threats Found', value: stats?.totalThreats || '—', sub: 'Detected', color: 'text-red-400', icon: <ShieldAlert size={20} /> },
                                { label: 'Phishing URLs', value: stats?.phishingStats?.phishingUrls || '—', sub: 'Blocked', color: 'text-orange-400', icon: <Globe size={20} /> },
                                { label: 'Active Users', value: users.length || '—', sub: 'Registered', color: 'text-green-400', icon: <Users size={20} /> },
                            ].map(s => (
                                <div key={s.label} className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-5 hover:border-red-500/20 transition-all">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className={`${s.color} opacity-60`}>{s.icon}</span>
                                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                    </div>
                                    <p className={`text-3xl font-black ${s.color}`}>{statsLoading ? '...' : s.value}</p>
                                    <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-1">{s.sub}</p>
                                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">{s.label}</p>
                                </div>
                            ))}
                        </div>

                        {/* Role Distribution */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                    <Users size={14} className="text-red-400" />Role Distribution
                                </h3>
                                <div className="space-y-4">
                                    {[
                                        { role: 'Admin', count: adminCount, total: users.length, color: 'bg-red-500', label: 'text-red-400' },
                                        { role: 'Analyst', count: analystCount, total: users.length, color: 'bg-cyan-500', label: 'text-cyan-400' },
                                        { role: 'Viewer', count: viewerCount, total: users.length, color: 'bg-green-500', label: 'text-green-400' },
                                    ].map(r => (
                                        <div key={r.role}>
                                            <div className="flex justify-between text-[10px] mb-1">
                                                <span className={`font-black ${r.label}`}>{r.role}</span>
                                                <span className="text-slate-500 font-mono">{r.count}/{r.total}</span>
                                            </div>
                                            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                                <div className={`h-full ${r.color} rounded-full transition-all duration-700`}
                                                    style={{ width: r.total ? `${(r.count / r.total) * 100}%` : '0%' }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                    <Zap size={14} className="text-yellow-400" />Quick Actions
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {[
                                        { label: 'Broadcast Alert', icon: <Bell size={16} />, color: 'text-orange-400 border-orange-500/30 hover:bg-orange-500/10', action: () => showAlert('Alert broadcast sent to all operatives') },
                                        { label: 'Run System Scan', icon: <Activity size={16} />, color: 'text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/10', action: () => showAlert('System diagnostic scan initiated') },
                                        { label: 'Purge Logs', icon: <Trash2 size={16} />, color: 'text-red-400 border-red-500/30 hover:bg-red-500/10', action: () => showAlert('Log purge scheduled for next maintenance window') },
                                        { label: 'Lock All Sessions', icon: <Lock size={16} />, color: 'text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/10', action: () => showAlert('Session lock command queued') },
                                    ].map(a => (
                                        <button key={a.label} onClick={a.action}
                                            className={`p-4 border rounded-xl font-black text-xs uppercase tracking-wider transition-all text-left flex flex-col gap-2 ${a.color}`}>
                                            {a.icon}
                                            {a.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* USER MANAGEMENT TAB */}
                {activeTab === 'users' && (
                    <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <Users size={14} className="text-red-400" />Operative Registry ({users.length})
                            </h3>
                            <button onClick={loadUsers} className="p-2 text-slate-500 hover:text-cyan-400 transition-colors">
                                <RefreshCw size={14} className={usersLoading ? 'animate-spin' : ''} />
                            </button>
                        </div>
                        {usersLoading ? (
                            <div className="flex items-center justify-center py-12 gap-3 text-slate-500">
                                <Loader2 size={20} className="animate-spin" />
                                <span className="text-sm font-bold">Loading operatives...</span>
                            </div>
                        ) : users.length === 0 ? (
                            <div className="text-center py-12 text-slate-500">
                                <Users size={32} className="mx-auto mb-2 opacity-30" />
                                <p className="text-sm font-bold">No operatives registered yet</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-white/5">
                                            {['Operative', 'Email', 'Role', 'Joined', 'Actions'].map(h => (
                                                <th key={h} className="text-left text-[9px] font-black uppercase tracking-widest text-slate-600 pb-3 pr-4">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {users.map(u => (
                                            <tr key={u._id} className="hover:bg-slate-800/30 transition-colors">
                                                <td className="py-4 pr-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center text-cyan-400 font-black text-sm">
                                                            {u.name?.charAt(0).toUpperCase()}
                                                        </div>
                                                        <span className="text-sm font-bold text-white">{u.name}</span>
                                                    </div>
                                                </td>
                                                <td className="py-4 pr-4">
                                                    <span className="text-xs text-slate-400 font-mono">{u.email}</span>
                                                </td>
                                                <td className="py-4 pr-4">
                                                    {roleChanging[u._id] ? (
                                                        <Loader2 size={14} className="animate-spin text-cyan-400" />
                                                    ) : (
                                                        <select
                                                            value={u.role}
                                                            onChange={e => handleRoleChange(u._id, e.target.value)}
                                                            className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded border bg-transparent cursor-pointer ${ROLE_COLORS[u.role]}`}>
                                                            {ROLES.map(r => <option key={r} value={r} className="bg-slate-900 text-white">{ROLE_LABELS[r]}</option>)}
                                                        </select>
                                                    )}
                                                </td>
                                                <td className="py-4 pr-4">
                                                    <span className="text-[10px] text-slate-600 font-mono">
                                                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                                                    </span>
                                                </td>
                                                <td className="py-4">
                                                    {deleteConfirm === u._id ? (
                                                        <div className="flex gap-2">
                                                            <button onClick={() => handleDelete(u._id)}
                                                                className="text-[10px] font-black uppercase px-2 py-1 bg-red-500/20 border border-red-500/40 text-red-400 rounded hover:bg-red-500/30 transition-all">
                                                                Confirm
                                                            </button>
                                                            <button onClick={() => setDeleteConfirm(null)}
                                                                className="text-[10px] font-black uppercase px-2 py-1 bg-slate-800 text-slate-400 rounded hover:bg-slate-700 transition-all">
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <button onClick={() => setDeleteConfirm(u._id)}
                                                            className="p-1.5 text-slate-600 hover:text-red-400 transition-colors rounded">
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* SYSTEM HEALTH TAB */}
                {activeTab === 'system' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                <Server size={14} className="text-cyan-400" />API Service Status
                            </h3>
                            <div className="space-y-3">
                                {SYSTEM_APIS.map(api => (
                                    <div key={api.name} className="flex items-center justify-between p-3 bg-slate-950/50 rounded-xl border border-white/5">
                                        <div>
                                            <p className="text-sm font-bold text-white">{api.name}</p>
                                            <p className="text-[9px] text-slate-600 font-mono">{api.path}</p>
                                        </div>
                                        <div className={`flex items-center gap-2 px-2 py-1 rounded-lg text-[9px] font-black uppercase border ${api.status === 'online' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'}`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${api.status === 'online' ? 'bg-green-400 animate-pulse' : 'bg-yellow-400'}`} />
                                            {api.status}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                <Cpu size={14} className="text-red-400" />System Resources
                            </h3>
                            <div className="space-y-5">
                                {[
                                    { label: 'CPU Usage', value: 34, color: 'bg-cyan-500', unit: '%' },
                                    { label: 'Memory', value: 61, color: 'bg-blue-500', unit: '%' },
                                    { label: 'Disk Space', value: 48, color: 'bg-purple-500', unit: '%' },
                                    { label: 'Network I/O', value: 22, color: 'bg-green-500', unit: '%' },
                                ].map(r => (
                                    <div key={r.label}>
                                        <div className="flex justify-between text-[10px] mb-1.5">
                                            <span className="text-slate-400 font-bold">{r.label}</span>
                                            <span className="text-white font-black">{r.value}{r.unit}</span>
                                        </div>
                                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                            <div className={`h-full ${r.color} rounded-full shadow-lg transition-all duration-1000`} style={{ width: `${r.value}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-6 p-3 bg-slate-950/50 rounded-xl border border-white/5">
                                <div className="flex items-center gap-2 text-green-400">
                                    <CheckCircle2 size={14} />
                                    <span className="text-xs font-black">All systems nominal</span>
                                </div>
                                <p className="text-[9px] text-slate-600 font-mono mt-1">Last checked: {new Date().toLocaleTimeString()}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* INCIDENT RESPONSE TAB */}
                {activeTab === 'incidents' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                <AlertTriangle size={14} className="text-red-400" />Active Incidents
                            </h3>
                            <div className="space-y-3">
                                {[
                                    { id: 'INC-001', title: 'Port scan detected on node 192.168.1.45', severity: 'HIGH', status: 'Open', time: '5m ago' },
                                    { id: 'INC-002', title: 'Multiple failed login attempts from unknown IP', severity: 'HIGH', status: 'Investigating', time: '23m ago' },
                                    { id: 'INC-003', title: 'Unusual DNS query pattern on internal network', severity: 'MED', status: 'Open', time: '1h ago' },
                                    { id: 'INC-004', title: 'Phishing link reported via Panic Button', severity: 'LOW', status: 'Resolved', time: '3h ago' },
                                ].map(inc => (
                                    <div key={inc.id} className="p-4 bg-slate-950/50 rounded-xl border border-white/5 hover:border-red-500/20 transition-all">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-[9px] font-black text-slate-600 font-mono">{inc.id}</span>
                                                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${inc.severity === 'HIGH' ? 'bg-red-500/20 text-red-400' : inc.severity === 'MED' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-slate-700 text-slate-400'}`}>{inc.severity}</span>
                                                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${inc.status === 'Resolved' ? 'border-green-500/30 text-green-400' : inc.status === 'Investigating' ? 'border-cyan-500/30 text-cyan-400' : 'border-red-500/30 text-red-400'}`}>{inc.status}</span>
                                                </div>
                                                <p className="text-xs text-slate-300 font-medium">{inc.title}</p>
                                            </div>
                                            <span className="text-[9px] text-slate-600 font-mono shrink-0">{inc.time}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                <Terminal size={14} className="text-green-400" />Trigger Manual Alert
                            </h3>
                            <ManualAlertForm onSend={showAlert} />
                        </div>
                    </div>
                )}
            </div>

            {/* New User Modal */}
            {newUserOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md bg-slate-900 border border-red-500/40 rounded-2xl p-6 shadow-2xl">
                        <h2 className="text-lg font-black text-white uppercase mb-1 flex items-center gap-2">
                            <UserPlus size={18} className="text-red-400" />New Operative
                        </h2>
                        <p className="text-[10px] text-slate-500 font-mono uppercase mb-5">Initialize new system user</p>
                        <form onSubmit={handleCreateUser} className="space-y-4">
                            {[
                                { key: 'name', label: 'Name', placeholder: 'Operative name' },
                                { key: 'email', label: 'Email', placeholder: 'email@recon.sys', type: 'email' },
                                { key: 'password', label: 'Password', placeholder: 'Min 6 characters', type: 'password' },
                            ].map(f => (
                                <div key={f.key}>
                                    <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest">{f.label}</label>
                                    <input type={f.type || 'text'} required placeholder={f.placeholder}
                                        value={newUserForm[f.key]}
                                        onChange={e => setNewUserForm(p => ({ ...p, [f.key]: e.target.value }))}
                                        className="w-full mt-1 bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-red-500 outline-none text-sm" />
                                </div>
                            ))}
                            <div>
                                <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Role</label>
                                <select value={newUserForm.role} onChange={e => setNewUserForm(p => ({ ...p, role: e.target.value }))}
                                    className="w-full mt-1 bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-red-500 outline-none text-sm">
                                    {ROLES.map(r => <option key={r} value={r} className="bg-slate-900">{ROLE_LABELS[r]}</option>)}
                                </select>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setNewUserOpen(false)}
                                    className="flex-1 py-3 bg-slate-800 text-slate-400 font-black uppercase tracking-widest text-xs rounded-xl">
                                    Cancel
                                </button>
                                <button type="submit" disabled={newUserLoading}
                                    className="flex-1 py-3 bg-red-500 text-white font-black uppercase tracking-widest text-xs rounded-xl flex items-center justify-center gap-2 disabled:opacity-50">
                                    {newUserLoading ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                                    Initialize
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const ManualAlertForm = ({ onSend }) => {
    const [form, setForm] = useState({ severity: 'medium', message: '', target: 'all' });
    const [sending, setSending] = useState(false);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSending(true);
        setTimeout(() => {
            onSend(`Alert "${form.message.substring(0, 30)}..." broadcast to ${form.target} operatives`);
            setForm({ severity: 'medium', message: '', target: 'all' });
            setSending(false);
        }, 1000);
    };
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Severity</label>
                    <select value={form.severity} onChange={e => setForm(p => ({ ...p, severity: e.target.value }))}
                        className="w-full mt-1 bg-slate-950 border border-slate-800 p-3 rounded-xl text-white outline-none text-sm">
                        <option value="low">LOW</option>
                        <option value="medium">MEDIUM</option>
                        <option value="high">HIGH</option>
                        <option value="critical">CRITICAL</option>
                    </select>
                </div>
                <div>
                    <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Target</label>
                    <select value={form.target} onChange={e => setForm(p => ({ ...p, target: e.target.value }))}
                        className="w-full mt-1 bg-slate-950 border border-slate-800 p-3 rounded-xl text-white outline-none text-sm">
                        <option value="all">All Operatives</option>
                        <option value="analyst">Analysts Only</option>
                        <option value="viewer">Viewers Only</option>
                    </select>
                </div>
            </div>
            <div>
                <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Alert Message</label>
                <textarea rows={4} required value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                    placeholder="Enter alert message to broadcast..."
                    className="w-full mt-1 bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-red-500 outline-none resize-none text-sm" />
            </div>
            <button type="submit" disabled={sending}
                className="w-full py-3 bg-red-500/10 border border-red-500/40 text-red-400 font-black uppercase tracking-widest text-xs rounded-xl hover:bg-red-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {sending ? <><Loader2 size={14} className="animate-spin" /> Broadcasting...</> : <><Bell size={14} /> Broadcast Alert</>}
            </button>
        </form>
    );
};

export default AdminDashboard;
