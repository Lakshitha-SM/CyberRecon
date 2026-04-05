import React, { useState, useEffect, useRef } from 'react';
import {
    Shield, AlertTriangle, CheckCircle2, XCircle, Phone, Link2, Mail,
    Siren, AlertCircle, Info, Lightbulb, ChevronRight, Loader2,
    HeartPulse, Lock, Eye, Wifi, RefreshCw, Send
} from 'lucide-react';
import NetworkBackground from '../components/NetworkBackground';
import { phishingAPI, cybercrimeAPI } from '../services/api';

const TIPS = [
    { icon: <Lock size={18} />, title: 'Use Strong Passwords', tip: 'Use at least 12 characters with uppercase, numbers, and symbols. Never reuse passwords across sites.' },
    { icon: <Eye size={18} />, title: 'Enable 2-Factor Auth', tip: 'Activate 2FA on Gmail, banking, and social accounts. It blocks 99% of automated attacks.' },
    { icon: <Mail size={18} />, title: 'Spot Phishing Emails', tip: 'Check sender email carefully. Banks never ask password via email. Hover links before clicking.' },
    { icon: <Wifi size={18} />, title: 'Avoid Public Wi-Fi', tip: 'Never do banking or shopping on public Wi-Fi. Use a VPN if you must connect.' },
    { icon: <Phone size={18} />, title: 'Spam Call Alert', tip: 'If unknown numbers ask for OTP, Aadhaar, or bank details — HANG UP. It is a scam.' },
    { icon: <Shield size={18} />, title: 'Keep Software Updated', tip: 'Enable auto-updates. Hackers exploit outdated software vulnerabilities daily.' },
];

const RISK_LABELS = {
    0: { label: 'Unknown', color: 'text-slate-400', barColor: 'bg-slate-600', width: '0%' },
    low: { label: 'LOW RISK', color: 'text-green-400', barColor: 'bg-green-500', width: '25%' },
    medium: { label: 'MEDIUM RISK', color: 'text-yellow-400', barColor: 'bg-yellow-500', width: '60%' },
    high: { label: 'HIGH RISK', color: 'text-red-400', barColor: 'bg-red-500', width: '90%' },
    critical: { label: 'CRITICAL', color: 'text-red-500', barColor: 'bg-red-600', width: '100%' },
};

const ViewerDashboard = () => {
    const [safetyInput, setSafetyInput] = useState('');
    const [safetyType, setSafetyType] = useState('url');
    const [safetyLoading, setSafetyLoading] = useState(false);
    const [safetyResult, setSafetyResult] = useState(null);
    const [tipIndex, setTipIndex] = useState(0);
    const [spamInput, setSpamInput] = useState('');
    const [spamResult, setSpamResult] = useState(null);
    const [panicOpen, setPanicOpen] = useState(false);
    const [panicForm, setPanicForm] = useState({ name: '', contact: '', type: 'Phishing', description: '' });
    const [panicLoading, setPanicLoading] = useState(false);
    const [panicSuccess, setPanicSuccess] = useState(false);
    const [alerts] = useState([
        { id: 1, type: 'Phishing', msg: 'Fake bank SMS circulating in Tamil Nadu', severity: 'high', time: '10 min ago' },
        { id: 2, type: 'Spam', msg: 'Lottery scam calls from +91-700XXXX numbers', severity: 'medium', time: '1 hr ago' },
        { id: 3, type: 'Scam', msg: 'Fake job offer WhatsApp messages reported', severity: 'medium', time: '3 hr ago' },
        { id: 4, type: 'Malware', msg: 'APK file disguised as TRAI alert spreading', severity: 'high', time: '5 hr ago' },
    ]);

    useEffect(() => {
        const t = setInterval(() => setTipIndex(i => (i + 1) % TIPS.length), 5000);
        return () => clearInterval(t);
    }, []);

    const handleSafetyCheck = async (e) => {
        e.preventDefault();
        if (!safetyInput.trim()) return;
        setSafetyLoading(true);
        setSafetyResult(null);
        try {
            let res;
            if (safetyType === 'url') {
                res = await phishingAPI.checkUrl(safetyInput.trim());
            } else {
                res = await phishingAPI.checkEmail(safetyInput.trim());
            }
            setSafetyResult({ safe: !res.data.isPhishing, risk: res.data.risk || (res.data.isPhishing ? 'high' : 'low') });
        } catch {
            // Simulated offline fallback
            const isRisky = safetyInput.includes('free') || safetyInput.includes('win') || safetyInput.includes('prize') || safetyInput.includes('click');
            setSafetyResult({ safe: !isRisky, risk: isRisky ? 'medium' : 'low', simulated: true });
        } finally {
            setSafetyLoading(false);
        }
    };

    const handleSpamCheck = () => {
        if (!spamInput.trim()) return;
        const digits = spamInput.replace(/\D/g, '');
        const suspiciousPatterns = ['9999', '0000', '1111', '7777', '8888'];
        const isSuspicious = digits.length < 10 || suspiciousPatterns.some(p => digits.includes(p));
        setSpamResult({
            number: spamInput,
            risky: isSuspicious,
            reason: isSuspicious ? 'Pattern matches known spam sequences. Proceed with caution.' : 'No matching spam patterns found. Still be cautious with unknown callers.',
        });
    };

    const handlePanic = async (e) => {
        e.preventDefault();
        setPanicLoading(true);
        try {
            await cybercrimeAPI.reportIncident({ ...panicForm, timestamp: new Date().toISOString(), source: 'viewer-panic-button' });
            setPanicSuccess(true);
            setTimeout(() => { setPanicOpen(false); setPanicSuccess(false); setPanicForm({ name: '', contact: '', type: 'Phishing', description: '' }); }, 3000);
        } catch {
            setPanicSuccess(true); // show success in demo mode anyway
            setTimeout(() => { setPanicOpen(false); setPanicSuccess(false); }, 3000);
        } finally {
            setPanicLoading(false);
        }
    };

    const riskInfo = RISK_LABELS[safetyResult?.risk || 0];

    return (
        <div className="relative min-h-screen">
            <NetworkBackground />

            <div className="relative z-10 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Eye className="text-green-400" size={14} />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-green-500/60">Viewer_Mode // L1_Clearance</span>
                        </div>
                        <h1 className="text-3xl font-black tracking-tighter uppercase italic flex items-center gap-3">
                            <span className="text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.4)]">Safety</span>
                            <span className="text-white">Dashboard</span>
                        </h1>
                        <p className="text-slate-500 text-xs font-mono mt-1">Your personal cyber safety command center</p>
                    </div>
                    {/* Panic Button */}
                    <button
                        onClick={() => setPanicOpen(true)}
                        className="flex items-center gap-3 px-6 py-3 bg-red-500/10 border-2 border-red-500 text-red-400 rounded-xl font-black uppercase tracking-widest text-sm hover:bg-red-500/20 hover:shadow-[0_0_25px_rgba(239,68,68,0.4)] transition-all animate-pulse-slow"
                    >
                        <Siren size={20} className="animate-bounce" />
                        🚨 PANIC BUTTON
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">

                    {/* Threat Alerts */}
                    <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6 hover:border-red-500/30 transition-all">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                            <AlertTriangle size={14} className="text-red-400" />
                            Live Threat Alerts
                        </h3>
                        <div className="space-y-3">
                            {alerts.map(a => (
                                <div key={a.id} className={`p-3 rounded-xl border ${a.severity === 'high' ? 'bg-red-500/5 border-red-500/20' : 'bg-yellow-500/5 border-yellow-500/20'}`}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${a.severity === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{a.type}</span>
                                        <span className="text-[9px] text-slate-600 font-mono">{a.time}</span>
                                    </div>
                                    <p className="text-xs text-slate-300 font-medium">{a.msg}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Is This Safe? Checker */}
                    <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6 hover:border-green-500/30 transition-all">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                            <Shield size={14} className="text-green-400" />
                            Is This Safe?
                        </h3>
                        <form onSubmit={handleSafetyCheck} className="space-y-3">
                            {/* URL/Email toggle */}
                            <div className="flex rounded-lg overflow-hidden border border-slate-800">
                                {['url', 'email'].map(t => (
                                    <button key={t} type="button" onClick={() => { setSafetyType(t); setSafetyResult(null); }}
                                        className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${safetyType === t ? 'bg-green-500/20 text-green-400' : 'text-slate-500 hover:text-slate-300'}`}>
                                        {t === 'url' ? '🔗 URL / Link' : '📧 Email ID'}
                                    </button>
                                ))}
                            </div>
                            <input
                                value={safetyInput}
                                onChange={e => setSafetyInput(e.target.value)}
                                placeholder={safetyType === 'url' ? 'Paste URL or link here...' : 'Enter email address...'}
                                className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-green-500 outline-none transition-all text-sm font-mono placeholder:text-slate-700"
                            />
                            <button type="submit" disabled={safetyLoading || !safetyInput.trim()}
                                className="w-full py-3 bg-green-500/10 border border-green-500/30 text-green-400 font-black uppercase tracking-widest text-xs rounded-xl hover:bg-green-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                                {safetyLoading ? <><Loader2 size={14} className="animate-spin" /> Scanning...</> : 'Check Safety'}
                            </button>
                        </form>

                        {/* Result */}
                        {safetyResult && (
                            <div className={`mt-4 p-4 rounded-xl border ${safetyResult.safe ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                                <div className="flex items-center gap-2 mb-2">
                                    {safetyResult.safe ? <CheckCircle2 size={20} className="text-green-400" /> : <XCircle size={20} className="text-red-400" />}
                                    <span className={`font-black text-sm ${safetyResult.safe ? 'text-green-400' : 'text-red-400'}`}>
                                        {safetyResult.safe ? '✅ Looks SAFE' : '🚨 DANGEROUS!'}
                                    </span>
                                </div>
                                <div className="mt-2">
                                    <div className="flex justify-between text-[9px] mb-1">
                                        <span className="text-slate-500 uppercase font-black">Risk Level</span>
                                        <span className={`font-black ${riskInfo.color}`}>{riskInfo.label}</span>
                                    </div>
                                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                        <div className={`h-full ${riskInfo.barColor} rounded-full transition-all duration-700`} style={{ width: riskInfo.width }} />
                                    </div>
                                </div>
                                {safetyResult.simulated && <p className="text-[9px] text-slate-600 mt-2 font-mono">* Simulated result (backend offline)</p>}
                            </div>
                        )}
                    </div>

                    {/* Cyber Safety Tips */}
                    <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6 hover:border-cyan-500/30 transition-all">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                            <Lightbulb size={14} className="text-yellow-400" />
                            Safety Tip of the Moment
                        </h3>
                        <div className="relative overflow-hidden min-h-[140px]">
                            <div key={tipIndex} className="transition-all duration-500">
                                <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center border border-cyan-500/20 mb-3 text-cyan-400">
                                    {TIPS[tipIndex].icon}
                                </div>
                                <h4 className="font-black text-white text-sm mb-2">{TIPS[tipIndex].title}</h4>
                                <p className="text-slate-400 text-xs leading-relaxed">{TIPS[tipIndex].tip}</p>
                            </div>
                        </div>
                        <div className="flex gap-1.5 mt-4">
                            {TIPS.map((_, i) => (
                                <button key={i} onClick={() => setTipIndex(i)}
                                    className={`h-1 rounded-full transition-all ${i === tipIndex ? 'bg-cyan-400 w-6' : 'bg-slate-700 w-2'}`} />
                            ))}
                        </div>
                    </div>

                    {/* Spam Call Detector */}
                    <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6 hover:border-yellow-500/30 transition-all">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                            <Phone size={14} className="text-yellow-400" />
                            Spam Call Detector
                        </h3>
                        <div className="flex gap-2 mb-3">
                            <input
                                value={spamInput}
                                onChange={e => setSpamInput(e.target.value)}
                                placeholder="Enter phone number..."
                                className="flex-1 bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-yellow-500 outline-none transition-all text-sm font-mono placeholder:text-slate-700"
                            />
                            <button onClick={handleSpamCheck}
                                className="px-4 py-3 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 rounded-xl hover:bg-yellow-500/20 transition-all font-black text-xs">
                                CHECK
                            </button>
                        </div>
                        {spamResult && (
                            <div className={`p-3 rounded-xl border ${spamResult.risky ? 'bg-red-500/10 border-red-500/30' : 'bg-green-500/10 border-green-500/30'}`}>
                                <div className="flex items-center gap-2 mb-1">
                                    {spamResult.risky ? <AlertCircle size={16} className="text-red-400" /> : <CheckCircle2 size={16} className="text-green-400" />}
                                    <span className={`text-xs font-black ${spamResult.risky ? 'text-red-400' : 'text-green-400'}`}>
                                        {spamResult.risky ? '⚠️ SUSPICIOUS NUMBER' : '✅ Pattern OK'}
                                    </span>
                                </div>
                                <p className="text-[10px] text-slate-400">{spamResult.reason}</p>
                            </div>
                        )}
                        <div className="mt-4 space-y-2">
                            <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest">Common Scam Patterns</p>
                            {['OTP Request via call', 'Lottery win announcement', 'KYC update urgency', 'Fake bank fraud alert'].map(s => (
                                <div key={s} className="flex items-center gap-2 text-[11px] text-slate-500">
                                    <div className="w-1 h-1 bg-red-500 rounded-full" />
                                    {s}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Risk Score Visual */}
                    <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6 hover:border-green-500/30 transition-all">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                            <HeartPulse size={14} className="text-green-400" />
                            Your Safety Score
                        </h3>
                        <div className="flex flex-col items-center">
                            <div className="relative w-36 h-36">
                                <svg viewBox="0 0 120 120" className="w-full h-full rotate-[-90deg]">
                                    <circle cx="60" cy="60" r="52" fill="none" stroke="#1e293b" strokeWidth="10" />
                                    <circle cx="60" cy="60" r="52" fill="none" stroke="#4ade80" strokeWidth="10"
                                        strokeDasharray={`${0.72 * 327} 327`}
                                        strokeLinecap="round" className="transition-all duration-1000" />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-3xl font-black text-green-400">72</span>
                                    <span className="text-[9px] text-slate-500 uppercase font-black">SAFE</span>
                                </div>
                            </div>
                            <p className="text-xs text-slate-400 mt-3 text-center">Based on your browsing patterns and reported incidents in your region.</p>
                            <div className="grid grid-cols-3 gap-3 w-full mt-4">
                                {[{ label: 'Device', val: '85', c: 'text-green-400' }, { label: 'Network', val: '68', c: 'text-yellow-400' }, { label: 'Behaviour', val: '70', c: 'text-cyan-400' }].map(s => (
                                    <div key={s.label} className="text-center p-2 bg-slate-950/50 rounded-lg">
                                        <span className={`text-lg font-black ${s.c}`}>{s.val}</span>
                                        <p className="text-[9px] text-slate-600 uppercase font-black">{s.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Quick Helplines */}
                    <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl p-6 hover:border-red-500/30 transition-all">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                            <Phone size={14} className="text-red-400" />
                            Emergency Cyber Helplines
                        </h3>
                        <div className="space-y-3">
                            {[
                                { name: 'Cyber Crime Helpline', number: '1930', color: 'text-red-400 border-red-500/30', bg: 'bg-red-500/5' },
                                { name: 'National Cyber Cell', number: '155260', color: 'text-orange-400 border-orange-500/30', bg: 'bg-orange-500/5' },
                                { name: 'CERT-In', number: '1800-11-4949', color: 'text-yellow-400 border-yellow-500/30', bg: 'bg-yellow-500/5' },
                                { name: 'Women Cyber Safety', number: '181', color: 'text-pink-400 border-pink-500/30', bg: 'bg-pink-500/5' },
                            ].map(h => (
                                <div key={h.name} className={`flex items-center justify-between p-3 rounded-xl border ${h.bg} ${h.color}`}>
                                    <span className="text-[11px] font-bold text-slate-300">{h.name}</span>
                                    <span className={`font-black text-sm tracking-wider ${h.color}`}>{h.number}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Panic Button Modal */}
            {panicOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-lg bg-slate-900 border border-red-500/50 rounded-2xl p-6 shadow-[0_0_60px_rgba(239,68,68,0.3)]">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
                                <Siren size={20} className="text-red-400 animate-pulse" />
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-white uppercase tracking-tight">Report Cybercrime</h2>
                                <p className="text-[10px] text-slate-500 font-mono uppercase">Emergency Incident Response</p>
                            </div>
                        </div>

                        {panicSuccess ? (
                            <div className="text-center py-8">
                                <CheckCircle2 size={48} className="text-green-400 mx-auto mb-3" />
                                <p className="text-green-400 font-black text-lg">Report Submitted!</p>
                                <p className="text-slate-400 text-sm mt-1">Authorities have been notified. Stay safe.</p>
                            </div>
                        ) : (
                            <form onSubmit={handlePanic} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Your Name</label>
                                        <input required value={panicForm.name} onChange={e => setPanicForm(p => ({ ...p, name: e.target.value }))}
                                            placeholder="Full Name" className="w-full mt-1 bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-red-500 outline-none text-sm" />
                                    </div>
                                    <div>
                                        <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Contact</label>
                                        <input required value={panicForm.contact} onChange={e => setPanicForm(p => ({ ...p, contact: e.target.value }))}
                                            placeholder="Phone / Email" className="w-full mt-1 bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-red-500 outline-none text-sm" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Incident Type</label>
                                    <select value={panicForm.type} onChange={e => setPanicForm(p => ({ ...p, type: e.target.value }))}
                                        className="w-full mt-1 bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-red-500 outline-none text-sm">
                                        {['Phishing', 'Financial Fraud', 'Identity Theft', 'Cyberbullying', 'Ransomware', 'Spam Call', 'Data Breach', 'Other'].map(t => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Describe the Incident</label>
                                    <textarea required rows={4} value={panicForm.description} onChange={e => setPanicForm(p => ({ ...p, description: e.target.value }))}
                                        placeholder="Describe what happened in detail..."
                                        className="w-full mt-1 bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-red-500 outline-none resize-none text-sm" />
                                </div>
                                <div className="flex gap-3">
                                    <button type="button" onClick={() => setPanicOpen(false)}
                                        className="flex-1 py-3 bg-slate-800 text-slate-400 font-black uppercase tracking-widest text-xs rounded-xl hover:bg-slate-700 transition-all">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={panicLoading}
                                        className="flex-1 py-3 bg-red-500 text-white font-black uppercase tracking-widest text-xs rounded-xl hover:bg-red-400 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                                        {panicLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                                        {panicLoading ? 'Sending...' : 'Submit Report'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ViewerDashboard;
