import React, { useState } from 'react';
import { Shield, Mail, Lock, Loader2, AlertCircle, CheckCircle2, ChevronDown } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

const ROLE_REDIRECT = {
    admin: '/admin-dashboard',
    analyst: '/',
    viewer: '/viewer-dashboard',
};

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            const { data } = await authAPI.login(email, password);

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({
                _id: data._id,
                name: data.name,
                email: data.email,
                role: data.role,
            }));

            setSuccess(`Access granted. Redirecting to ${data.role.toUpperCase()} dashboard...`);

            setTimeout(() => {
                navigate(ROLE_REDIRECT[data.role] || '/');
            }, 900);

        } catch (err) {
            const msg = err.response?.data?.message;
            if (!msg && err.code === 'ERR_NETWORK') {
                setError('⚠️ Cannot reach server. Ensure backend is running on port 5000.');
            } else {
                setError(msg || 'Access Denied: Invalid Credentials');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
            {/* HUD Grid Background */}
            <div className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                    backgroundImage: 'linear-gradient(rgba(34,211,238,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.05) 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                }} />

            {/* Glow orbs */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-md bg-slate-900 border border-cyan-500/50 rounded-2xl p-8 relative z-10 shadow-[0_0_50px_rgba(34,211,238,0.1)] backdrop-blur-xl">
                <div className="flex flex-col items-center mb-10">
                    <div className="w-16 h-16 bg-cyan-500/10 rounded-xl flex items-center justify-center border border-cyan-500/30 mb-4 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
                        <Shield className="text-cyan-400 w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-black tracking-tighter text-white italic">
                        SYSTEM <span className="text-cyan-400">ACCESS</span>
                    </h1>
                    <p className="text-[10px] text-slate-500 mt-2 font-mono uppercase tracking-[0.3em]">
                        Encrypted Authentication Gateway
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-6 p-3 bg-red-500/10 border border-red-500/50 rounded-lg flex items-center gap-3 text-red-400 text-xs font-bold">
                        <AlertCircle size={16} className="shrink-0" />
                        {error}
                    </div>
                )}

                {/* Success */}
                {success && (
                    <div className="mb-6 p-3 bg-green-500/10 border border-green-500/50 rounded-lg flex items-center gap-3 text-green-400 text-xs font-bold">
                        <CheckCircle2 size={16} className="shrink-0" />
                        {success}
                    </div>
                )}

                <form className="space-y-6" onSubmit={handleLogin}>
                    <div className="space-y-2">
                        <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest ml-1">Identity Vector</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-cyan-400 transition-colors w-4 h-4" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="OPERATIVE_ID@RECON.SYS"
                                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-800 font-mono text-sm"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest ml-1">Security Credentials</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-cyan-400 transition-colors w-4 h-4" />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••••••"
                                className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-xl text-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-800 font-mono text-sm"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !!success}
                        className="w-full py-4 bg-cyan-500 text-slate-950 font-black rounded-xl hover:bg-cyan-400 transition-all hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] active:scale-95 uppercase tracking-widest text-xs flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale"
                    >
                        {loading
                            ? <><Loader2 className="animate-spin" size={18} /> Authenticating...</>
                            : success
                                ? <><CheckCircle2 size={18} /> Authorized</>
                                : 'Authorize Access'}
                    </button>
                </form>

                {/* Role legend */}
                <div className="mt-6 p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                    <p className="text-[9px] text-slate-600 uppercase font-black tracking-widest mb-2">Clearance Levels</p>
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { role: 'VIEWER', level: 'L1', color: 'text-green-500' },
                            { role: 'ANALYST', level: 'L3', color: 'text-cyan-500' },
                            { role: 'ADMIN', level: 'L5', color: 'text-red-400' },
                        ].map(r => (
                            <div key={r.role} className="text-center">
                                <span className={`text-[10px] font-black ${r.color}`}>{r.level}</span>
                                <p className="text-[8px] text-slate-600 font-bold uppercase mt-0.5">{r.role}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-6 text-center border-t border-slate-800 pt-6">
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">
                        New Operative? <Link to="/register" className="text-cyan-500 hover:text-cyan-300 transition-colors">Apply for Security Clearance</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
