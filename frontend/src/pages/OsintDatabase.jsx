import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
    Globe, Server, Shield, Search, Database, Wifi, Code2,
    Loader2, RefreshCw, AlertCircle, ChevronDown, ChevronUp
} from 'lucide-react';


const OsintDatabase = () => {
    const [domain, setDomain] = useState(() => localStorage.getItem('lastScannedDomain') || '');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [liveFetch, setLiveFetch] = useState(false);
    const [showAllSubdomains, setShowAllSubdomains] = useState(false);

    const fetchOsint = async (d, live = false) => {
        if (!d) return;
        setLoading(true);
        setError(null);
        try {
            const endpoint = live ? `/osint/live/${d}` : `/osint/${d}`;
            const res = await api.get(endpoint);
            setData(res.data);
        } catch (err) {
            if (!live) {
                // Fallback to live fetch if no stored data
                try {
                    const res2 = await api.get(`/osint/live/${d}`);
                    setData(res2.data);
                } catch (e2) {
                    setError('No OSINT data available. Run a dashboard scan first.');
                }
            } else {
                setError('Live OSINT fetch failed: ' + (err.response?.data?.message || err.message));
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const saved = localStorage.getItem('lastScannedDomain');
        if (saved) {
            setDomain(saved);
            fetchOsint(saved);
        }
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (domain) {
            localStorage.setItem('lastScannedDomain', domain);
            fetchOsint(domain, liveFetch);
        }
    };

    const domainAliases = {
        A: 'IPv4 Addresses', AAAA: 'IPv6 Addresses', MX: 'Mail Servers',
        NS: 'Name Servers', CNAME: 'CNAME', TXT: 'TXT Records'
    };

    const visibleSubdomains = showAllSubdomains
        ? (data?.subdomains || [])
        : (data?.subdomains || []).slice(0, 6);

    return (
        <div className="animate-in fade-in duration-500">
            <div className="max-w-full space-y-8">

                {/* Header */}
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-cyan-500 mb-2">
                        <Database size={16} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Intelligence_Repository</span>
                    </div>
                    <h2 className="text-4xl font-black tracking-tighter uppercase italic">
                        OSINT <span className="text-cyan-500">Database</span>
                    </h2>
                    <p className="text-slate-400 text-sm font-medium">Open-source intelligence gathered from domain reconnaissance.</p>
                </div>

                {/* Search */}
                <form onSubmit={handleSearch} className="flex gap-3">
                    <div className="relative flex-1 max-w-xl">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                            type="text"
                            value={domain}
                            onChange={e => setDomain(e.target.value)}
                            placeholder="Enter domain (e.g. example.com)"
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm font-mono focus:border-cyan-500/50 outline-none transition-all placeholder:text-slate-600"
                        />
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                        <input type="checkbox" checked={liveFetch} onChange={e => setLiveFetch(e.target.checked)}
                            className="accent-cyan-500 w-4 h-4" />
                        Live Fetch
                    </label>
                    <button type="submit" className="px-6 py-3 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-xl font-bold text-sm hover:bg-cyan-500/20 transition-all flex items-center gap-2">
                        <RefreshCw size={14} />
                        Analyze
                    </button>
                </form>

                {/* Error / Loading */}
                {error && (
                    <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                        <AlertCircle size={18} /> {error}
                    </div>
                )}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-32 gap-4">
                        <Loader2 className="text-cyan-500 animate-spin" size={32} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Gathering OSINT intelligence...</span>
                    </div>
                )}

                {/* Results */}
                {!loading && data && (
                    <div className="space-y-6">

                        {/* Top Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                            {[
                                { icon: <Globe size={20} />, label: 'Target Domain', value: data.domain, color: 'cyan' },
                                { icon: <Wifi size={20} />, label: 'IP Address', value: data.ip, color: 'green' },
                                { icon: <Shield size={20} />, label: 'Registrar', value: data.registrar, color: 'violet' },
                                { icon: <Server size={20} />, label: 'Domain Status', value: data.domainStatus?.split(' ')[0] || 'Unknown', color: 'orange' },
                            ].map((card) => (
                                <div key={card.label} className={`bg-slate-900/60 border border-${card.color}-500/20 rounded-2xl p-5 flex items-start gap-4 hover:border-${card.color}-500/40 transition-all`}>
                                    <div className={`p-2 bg-${card.color}-500/10 rounded-xl text-${card.color}-400`}>{card.icon}</div>
                                    <div className="min-w-0">
                                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">{card.label}</p>
                                        <p className={`font-black text-sm text-${card.color}-400 truncate`}>{card.value || 'Unknown'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                            {/* DNS Records */}
                            <div className="xl:col-span-2 bg-slate-900/60 border border-white/5 rounded-2xl p-6">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-5 flex items-center gap-2">
                                    <Server size={12} className="text-cyan-400" /> DNS_Records
                                </h3>
                                <div className="space-y-3">
                                    {Object.entries(data.dnsRecords || {}).filter(([, v]) => Array.isArray(v) ? v.length : v).map(([type, records]) => (
                                        <div key={type} className="flex items-start gap-4 text-sm border-b border-white/5 pb-3 last:border-0 last:pb-0">
                                            <span className="font-black text-cyan-400 w-16 shrink-0 text-[10px] uppercase tracking-widest pt-0.5">{type}</span>
                                            <div className="flex flex-wrap gap-2">
                                                {(Array.isArray(records) ? records : [records]).map((r, i) => (
                                                    <span key={i} className="font-mono text-xs text-slate-300 bg-slate-800 px-2 py-0.5 rounded-lg truncate max-w-xs">
                                                        {typeof r === 'object' ? JSON.stringify(r) : r}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                    {!data.dnsRecords || Object.keys(data.dnsRecords).length === 0 ? (
                                        <p className="text-slate-500 text-sm font-mono">No DNS records retrieved.</p>
                                    ) : null}
                                </div>
                            </div>

                            {/* Tech Stack */}
                            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-5 flex items-center gap-2">
                                    <Code2 size={12} className="text-violet-400" /> Tech_Fingerprint
                                </h3>
                                {(data.technologies || []).length === 0 ? (
                                    <p className="text-slate-500 text-xs font-mono">No technologies detected.</p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {data.technologies.map((tech, i) => (
                                            <span key={i} className="px-3 py-1 bg-violet-500/10 border border-violet-500/20 text-violet-300 rounded-full text-xs font-bold">
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                )}
                                {data.expiryDate && data.expiryDate !== 'Unknown' && (
                                    <div className="mt-5 pt-5 border-t border-white/5">
                                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Expiry Date</p>
                                        <p className="text-orange-400 font-mono text-xs font-bold">{data.expiryDate}</p>
                                    </div>
                                )}
                                {data.scannedAt && (
                                    <div className="mt-3">
                                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Last Scanned</p>
                                        <p className="text-slate-400 font-mono text-xs">{new Date(data.scannedAt).toLocaleString()}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Subdomains */}
                        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-5 flex items-center gap-2">
                                <Globe size={12} className="text-green-400" /> Subdomain_Index
                                <span className="ml-auto text-[10px] text-slate-600 font-mono">{(data.subdomains || []).length} found</span>
                            </h3>
                            {(data.subdomains || []).length === 0 ? (
                                <p className="text-slate-500 text-xs font-mono">No subdomains enumerated.</p>
                            ) : (
                                <>
                                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2">
                                        {visibleSubdomains.map((sub, i) => (
                                            <div key={i} className="flex items-center gap-2 px-3 py-2 bg-slate-800/60 rounded-lg text-xs text-slate-300 font-mono hover:text-green-400 border border-white/5 hover:border-green-500/20 transition-all truncate">
                                                <div className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                                                {sub}
                                            </div>
                                        ))}
                                    </div>
                                    {data.subdomains.length > 6 && (
                                        <button onClick={() => setShowAllSubdomains(!showAllSubdomains)}
                                            className="mt-3 flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors font-bold">
                                            {showAllSubdomains ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                            {showAllSubdomains ? 'Show less' : `Show ${data.subdomains.length - 6} more`}
                                        </button>
                                    )}
                                </>
                            )}
                        </div>

                    </div>
                )}

                {/* Empty state */}
                {!loading && !data && !error && (
                    <div className="py-32 text-center border-2 border-dashed border-white/5 rounded-3xl">
                        <Database className="mx-auto text-slate-800 mb-4" size={48} />
                        <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.4em]">Enter a domain or run a mission first</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OsintDatabase;
