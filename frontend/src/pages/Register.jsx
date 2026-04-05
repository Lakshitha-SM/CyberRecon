import React, { useState } from 'react';
import { Shield, Mail, Lock, UserPlus, Loader2, AlertCircle, CheckCircle2, User, ChevronDown } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

const ROLE_REDIRECT = {
    admin: '/admin-dashboard',
    analyst: '/',
    viewer: '/viewer-dashboard',
};

const ROLES = [
    { value: 'viewer', label: 'VIEWER — L1 (Read Only)', color: 'text-green-400' },
    { value: 'analyst', label: 'ANALYST — L3 (Analyst Tools)', color: 'text-cyan-400' },
];

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('viewer');
    const [roleOpen, setRoleOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            const { data } = await authAPI.register(name, email, password, role);

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({
                _id: data._id,
                name: data.name,
                email: data.email,
                role: data.role,
            }));

            setSuccess(`Operative initialized as ${data.role.toUpperCase()}. Booting dashboard...`);
            setTimeout(() => navigate(ROLE_REDIRECT[data.role] || '/'), 900);
        } catch (err) {
            const msg = err.response?.data?.message;
            if (!msg && err.code === 'ERR_NETWORK') {
                setError('⚠️ Cannot reach server. Ensure backend is running on port 5000.');
            } else {
                setError(msg || 'Initialization Failed: Invalid Parameters');
            }
        } finally {
            setLoading(false);
        }
    };

    const selectedRole = ROLES.find(r => r.value === role);

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                    backgroundImage: 'linear-gradient(rgba(34,211,238,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.05) 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                }} />
            <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-md bg-slate-900 border border-cyan-500/50 rounded-2xl p-8 relative z-10 shadow-[0_0_50px_rgba(34,211,238,0.1)] backdrop-blur-xl">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 bg-cyan-500/10 rounded-xl flex items-center justify-center border border-cyan-500/30 mb-4 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
                        <UserPlus className="text-cyan-400 w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-black tracking-tighter text-white italic">
                        OPERATIVE <span className="text-cyan-400">SIGNUP</span>
                    </h1>
                    <p className="text-[10px] text-slate-500 mt-2 font-mono uppercase tracking-[0.3em]">
                        Initialize Mission Credentials
                    </p>
                </div>

                {error && (
                    <div className="mb-5 p-3 bg-red-500/10 border border-red-500/50 rounded-lg flex items-center gap-3 text-red-400 text-xs font-bold">
                        <AlertCircle size={16} className="shrink-0" />
                        {error}
                    </div>
                )}
                {success && (
                    <div className="mb-5 p-3 bg-green-500/10 border border-green-500/50 rounded-lg flex items-center gap-3 text-green-400 text-xs font-bold">
                        <CheckCircle2 size={16} className="shrink-0" />
                        {success}
                    </div>
                )}

                <form className="space-y-4" onSubmit={handleRegister}>
                    {/* Name */}
                    <div className="space-y-1">
                        <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest ml-1">Operative Alias</label>
                        <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-cyan-400 transition-colors w-4 h-4" />
                            <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
                                placeholder="CODENAME / ALIAS"
                                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-800 font-mono text-sm" />
                        </div>
                    </div>

                    {/* Email */}
                    <div className="space-y-1">
                        <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest ml-1">Identity Vector</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-cyan-400 transition-colors w-4 h-4" />
                            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                                placeholder="OPERATIVE_ID@RECON.SYS"
                                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-800 font-mono text-sm" />
                        </div>
                    </div>

                    {/* Password */}
                    <div className="space-y-1">
                        <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest ml-1">Secure Passkey</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-cyan-400 transition-colors w-4 h-4" />
                            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                                placeholder="MIN 6 CHARACTERS"
                                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-800 font-mono text-sm" />
                        </div>
                    </div>

                    {/* Role Selector */}
                    <div className="space-y-1">
                        <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest ml-1">Security Clearance</label>
                        <div className="relative">
                            <button type="button" onClick={() => setRoleOpen(!roleOpen)}
                                className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl text-left flex items-center justify-between hover:border-cyan-500/50 transition-all focus:border-cyan-500 outline-none">
                                <span className={`font-mono text-sm font-bold ${selectedRole?.color}`}>{selectedRole?.label}</span>
                                <ChevronDown size={16} className={`text-slate-500 transition-transform ${roleOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {roleOpen && (
                                <div className="absolute top-full mt-1 w-full bg-slate-900 border border-cyan-500/30 rounded-xl overflow-hidden z-20 shadow-2xl">
                                    {ROLES.map(r => (
                                        <button key={r.value} type="button"
                                            onClick={() => { setRole(r.value); setRoleOpen(false); }}
                                            className={`w-full p-4 text-left font-mono text-sm font-bold hover:bg-slate-800 transition-colors ${r.color} ${role === r.value ? 'bg-slate-800' : ''}`}>
                                            {r.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <p className="text-[9px] text-slate-600 ml-1 font-mono">Admin accounts are promoted by system administrators.</p>
                    </div>

                    <button type="submit" disabled={loading || !!success}
                        className="w-full py-4 bg-cyan-500 text-slate-950 font-black rounded-xl hover:bg-cyan-400 transition-all hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] active:scale-95 uppercase tracking-widest text-xs mt-2 flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale">
                        {loading
                            ? <><Loader2 className="animate-spin" size={18} /> Initializing...</>
                            : success
                                ? <><CheckCircle2 size={18} /> Initialized</>
                                : 'Initialize Account'}
                    </button>
                </form>

                <div className="mt-6 text-center border-t border-slate-800 pt-6">
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">
                        Already verified? <Link to="/login" className="text-cyan-500 hover:text-cyan-300 transition-colors">Return to Portal</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
