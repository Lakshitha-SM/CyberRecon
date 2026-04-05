import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
    ShieldAlert, AlertTriangle, CheckCircle, XCircle,
    Search, RefreshCw, Loader2, AlertCircle, Zap, Globe
} from 'lucide-react';


const severityConfig = {
    CRITICAL: { color: 'red', label: 'CRITICAL' },
    HIGH: { color: 'red', label: 'HIGH' },
    MEDIUM: { color: 'orange', label: 'MEDIUM' },
    LOW: { color: 'cyan', label: 'LOW' },
};

const ThreatIntelligence = () => {
    const [domain, setDomain] = useState(() => localStorage.getItem('lastScannedDomain') || '');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchThreats = async (d) => {
        if (!d) return;
        setLoading(true);
        setError(null);
        try {
            const res = await api.get(`/threats/${d}`);
            setData(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to retrieve threat data.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const saved = localStorage.getItem('lastScannedDomain');
        if (saved) { setDomain(saved); fetchThreats(saved); }
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (domain) { localStorage.setItem('lastScannedDomain', domain); fetchThreats(domain); }
    };

    const scoreColor = data
        ? data.threatScore >= 70 ? '#ef4444' : data.threatScore >= 40 ? '#f97316' : '#22d3ee'
        : '#22d3ee';

    const scoreDeg = data ? (data.threatScore / 100) * 180 : 0;

    return (
        <div className="animate-in fade-in duration-500">
            <div className="max-w-full space-y-8">

                {/* Header */}
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-red-500 mb-2">
                        <ShieldAlert size={16} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Threat_Analysis_Engine</span>
                    </div>
                    <h2 className="text-4xl font-black tracking-tighter uppercase italic">
                        Threat <span className="text-red-500">Intelligence</span>
                    </h2>
                    <p className="text-slate-400 text-sm font-medium">Real-time threat scoring, CVE mapping, and blacklist analysis.</p>
                </div>

                {/* Search */}
                <form onSubmit={handleSearch} className="flex gap-3">
                    <div className="relative flex-1 max-w-xl">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                            type="text" value={domain} onChange={e => setDomain(e.target.value)}
                            placeholder="Enter domain to analyze threats..."
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm font-mono focus:border-red-500/50 outline-none transition-all placeholder:text-slate-600"
                        />
                    </div>
                    <button type="submit" className="px-6 py-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl font-bold text-sm hover:bg-red-500/20 transition-all flex items-center gap-2">
                        <RefreshCw size={14} /> Scan Threats
                    </button>
                </form>

                {error && <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm"><AlertCircle size={18} />{error}</div>}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-32 gap-4">
                        <Loader2 className="text-red-500 animate-spin" size={32} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Analyzing threat vectors...</span>
                    </div>
                )}

                {!loading && data && (
                    <div className="space-y-6">

                        {/* Score + Status Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                            {/* Threat Score Gauge */}
                            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center">
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-4">Threat_Score</p>
                                <div className="relative w-36 h-[72px] overflow-hidden mb-2">
                                    <div className="absolute w-36 h-36 rounded-full border-[14px] border-slate-800 top-0 left-0" />
                                    <div className="absolute w-36 h-36 rounded-full border-[14px] top-0 left-0"
                                        style={{
                                            borderColor: 'transparent',
                                            borderTopColor: scoreColor,
                                            borderRightColor: scoreDeg > 90 ? scoreColor : 'transparent',
                                            transform: `rotate(${-90 + Math.min(scoreDeg, 180)}deg)`,
                                            transition: 'transform 1.2s ease-out'
                                        }} />
                                </div>
                                <span className="text-4xl font-black" style={{ color: scoreColor }}>{data.threatScore}</span>
                                <span className="text-[9px] text-slate-500 font-mono mt-1">/ 100</span>
                            </div>

                            {/* Blacklist Status */}
                            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center gap-3">
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Blacklist_Status</p>
                                {data.blacklistStatus === 'CLEAN' ? (
                                    <CheckCircle size={40} className="text-green-500" />
                                ) : data.blacklistStatus === 'SUSPICIOUS' ? (
                                    <AlertTriangle size={40} className="text-orange-500" />
                                ) : (
                                    <XCircle size={40} className="text-red-500" />
                                )}
                                <span className={`text-sm font-black ${data.blacklistStatus === 'CLEAN' ? 'text-green-400' : data.blacklistStatus === 'SUSPICIOUS' ? 'text-orange-400' : 'text-red-400'}`}>
                                    {data.blacklistStatus}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">{data.maliciousReports} malicious reports</span>
                            </div>

                            {/* Risk Level */}
                            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center gap-3">
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Risk_Classification</p>
                                <div className={`text-3xl font-black ${data.riskLevel === 'HIGH' ? 'text-red-400' : data.riskLevel === 'MEDIUM' ? 'text-orange-400' : 'text-cyan-400'}`}>
                                    {data.riskLevel}
                                </div>
                                <div className="flex items-center gap-1.5">
                                    {['HIGH', 'MEDIUM', 'LOW'].map(r => (
                                        <div key={r} className={`h-1.5 w-10 rounded-full ${data.riskLevel === 'HIGH' ? (r === 'HIGH' ? 'bg-red-500' : r === 'MEDIUM' ? 'bg-red-500/30' : 'bg-slate-700') : data.riskLevel === 'MEDIUM' ? (r === 'LOW' ? 'bg-slate-700' : 'bg-orange-500') : (r === 'LOW' ? 'bg-cyan-500' : 'bg-slate-700')}`} />
                                    ))}
                                </div>
                                <p className="text-[10px] font-mono text-slate-500">Last checked: {new Date(data.lastChecked).toLocaleTimeString()}</p>
                            </div>
                        </div>

                        {/* Exposed Services */}
                        {data.exposedServices && data.exposedServices.length > 0 && (
                            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-5 flex items-center gap-2">
                                    <Zap size={12} className="text-orange-400" /> Exposed_Services
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
                                    {data.exposedServices.map((svc, i) => (
                                        <div key={i} className={`p-4 rounded-xl border text-center ${svc.risk === 'HIGH' ? 'bg-red-500/5 border-red-500/20' : svc.risk === 'MEDIUM' ? 'bg-orange-500/5 border-orange-500/20' : 'bg-cyan-500/5 border-cyan-500/20'}`}>
                                            <p className={`text-lg font-black ${svc.risk === 'HIGH' ? 'text-red-400' : svc.risk === 'MEDIUM' ? 'text-orange-400' : 'text-cyan-400'}`}>{svc.port}</p>
                                            <p className="text-[10px] font-bold text-slate-300">{svc.service}</p>
                                            <p className={`text-[9px] font-black uppercase tracking-widest mt-1 ${svc.risk === 'HIGH' ? 'text-red-500' : svc.risk === 'MEDIUM' ? 'text-orange-500' : 'text-cyan-500'}`}>{svc.risk}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* CVE Table */}
                        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-5 flex items-center gap-2">
                                <ShieldAlert size={12} className="text-red-400" /> Known_Vulnerabilities
                                <span className="ml-auto text-[10px] font-mono text-slate-600">{data.knownVulnerabilities.length} CVEs</span>
                            </h3>
                            <div className="space-y-3">
                                {data.knownVulnerabilities.map((vuln, i) => {
                                    const cfg = severityConfig[vuln.severity] || severityConfig.LOW;
                                    return (
                                        <div key={i} className={`flex items-start gap-4 p-4 rounded-xl bg-${cfg.color}-500/5 border border-${cfg.color}-500/10`}>
                                            <span className={`text-[9px] font-black px-2 py-1 rounded border bg-${cfg.color}-500/10 border-${cfg.color}-500/30 text-${cfg.color}-400 shrink-0`}>{cfg.label}</span>
                                            <div>
                                                <p className="text-sm font-bold text-white">{vuln.title}</p>
                                                <p className="text-xs text-slate-400 mt-0.5">{vuln.description}</p>
                                                {vuln.cve && <p className="text-[10px] font-mono text-slate-600 mt-1">{vuln.cve}</p>}
                                            </div>
                                        </div>
                                    );
                                })}
                                {data.knownVulnerabilities.length === 0 && (
                                    <div className="flex items-center gap-3 text-green-400 text-sm">
                                        <CheckCircle size={18} /> No critical vulnerabilities detected.
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                )}

                {!loading && !data && !error && (
                    <div className="py-32 text-center border-2 border-dashed border-white/5 rounded-3xl">
                        <ShieldAlert className="mx-auto text-slate-800 mb-4" size={48} />
                        <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.4em]">Enter a domain to analyze threats</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ThreatIntelligence;
