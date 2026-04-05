import React, { useState, useRef, useEffect } from 'react';
import {
    Radio, Search, Loader2, Shield, Globe, Server,
    Wifi, Code2, AlertTriangle, CheckCircle, Terminal,
    Activity, ChevronRight, Zap, Lock
} from 'lucide-react';
import { scannerAPI } from '../services/api';
import api from '../services/api';

// ── helper: append log with timestamp ─────────────────────────────────────────
const makeLog = (text, type = 'info') => ({
    id: `${Date.now()}-${Math.random()}`,
    text,
    type,
    time: new Date().toLocaleTimeString('en-US', { hour12: false })
});

const LOG_COLORS = {
    info: 'text-cyan-400',
    success: 'text-green-400',
    warn: 'text-yellow-400',
    error: 'text-red-400',
    dim: 'text-slate-500',
};

// ── Risk scoring ─────────────────────────────────────────────────────────────
const calcRisk = (openPorts = []) => {
    const n = openPorts.length;
    if (n >= 7) return { score: 8.5, label: 'HIGH', color: '#ef4444' };
    if (n >= 4) return { score: 5.5, label: 'MODERATE', color: '#f97316' };
    return { score: 2.5, label: 'LOW', color: '#22d3ee' };
};

const SERVICE_ICONS = {
    HTTP: <Globe size={16} />, HTTPS: <Lock size={16} />,
    SSH: <Terminal size={16} />, FTP: <Server size={16} />,
    MySQL: <Activity size={16} />, 'HTTP-Alt': <Wifi size={16} />,
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const ScanPage = () => {
    const [domain, setDomain] = useState('');
    const [scanning, setScanning] = useState(false);
    const [logs, setLogs] = useState([]);
    const [result, setResult] = useState(null);
    const [progress, setProgress] = useState(0);
    const logRef = useRef(null);

    // auto-scroll console
    useEffect(() => {
        if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    }, [logs]);

    const addLog = (text, type = 'info') =>
        setLogs(prev => [...prev, makeLog(text, type)]);

    const handleScan = async (e) => {
        e.preventDefault();
        if (!domain.trim()) return;

        setScanning(true);
        setResult(null);
        setLogs([]);
        setProgress(0);

        // save domain for cross-page continuity
        localStorage.setItem('lastScannedDomain', domain.trim());

        addLog('═══════════════════════════════════', 'dim');
        addLog(`INITIALIZING OSINT ENGINE FOR: ${domain.toUpperCase()}`, 'info');
        addLog('═══════════════════════════════════', 'dim');

        try {
            // ── Step 1: DNS ──────────────────────────────────────────────────
            addLog('STEP 1/5 ▶ DNS RESOLUTION', 'info');
            setProgress(10);
            let ip = 'Unknown';
            let dnsRecords = {};
            try {
                const dnsRes = await scannerAPI.getDNS(domain);
                dnsRecords = dnsRes.data || {};
                ip = (dnsRecords.A || [])[0] || 'Unresolved';
                addLog(`TARGET RESOLVED → IP: ${ip}`, 'success');
                if (dnsRecords.MX?.length)
                    addLog(`MAIL SERVERS: ${dnsRecords.MX.map(r => r.exchange || r).join(', ')}`, 'dim');
                if (dnsRecords.NS?.length)
                    addLog(`NAME SERVERS: ${dnsRecords.NS.slice(0, 3).join(', ')}`, 'dim');
            } catch (_) {
                addLog('DNS resolution failed — proceeding', 'warn');
            }

            // ── Step 2: WHOIS ────────────────────────────────────────────────
            addLog('STEP 2/5 ▶ WHOIS LOOKUP', 'info');
            setProgress(28);
            let whois = {};
            try {
                const whoisRes = await scannerAPI.getWhois(domain);
                whois = whoisRes.data || {};
                addLog(`REGISTRAR: ${whois.registrar || 'Unknown'}`, 'success');
                addLog(`EXPIRY:    ${whois.expiry || 'Unknown'}`, 'dim');
                addLog(`STATUS:    ${whois.status || 'Unknown'}`, 'dim');
            } catch (_) {
                addLog('WHOIS lookup unavailable', 'warn');
            }

            // ── Step 3: Subdomains ───────────────────────────────────────────
            addLog('STEP 3/5 ▶ SUBDOMAIN ENUMERATION', 'info');
            setProgress(48);
            let subdomains = [];
            try {
                const subRes = await scannerAPI.getSubdomains(domain);
                subdomains = subRes.data || [];
                if (subdomains.length > 0) {
                    subdomains.slice(0, 8).forEach(s => addLog(`DISCOVERED: ${s}`, 'success'));
                    if (subdomains.length > 8)
                        addLog(`+ ${subdomains.length - 8} more subdomains`, 'dim');
                } else {
                    addLog('No additional subdomains discovered', 'dim');
                }
            } catch (_) {
                addLog('Subdomain enumeration failed', 'warn');
            }

            // ── Step 4: Port Scan ────────────────────────────────────────────
            addLog('STEP 4/5 ▶ PORT SCAN INITIATED', 'info');
            setProgress(68);
            let openPorts = [];
            try {
                const portRes = await api.post('/scan/portscan', { target: domain });
                openPorts = portRes.data?.openPorts || portRes.data?.results?.openPorts || [];
                if (openPorts.length > 0) {
                    openPorts.forEach(p => {
                        const risk = [21, 23, 3306].includes(p.port) ? 'warn' : 'success';
                        addLog(`PORT ${p.port} OPEN → ${p.service || 'Unknown'}`, risk);
                    });
                } else {
                    addLog('No open ports detected on common services', 'dim');
                }
            } catch (_) {
                addLog('Port scan timed out — using passive data', 'warn');
            }

            // ── Step 5: Technology Detection ─────────────────────────────────
            addLog('STEP 5/5 ▶ TECHNOLOGY FINGERPRINTING', 'info');
            setProgress(88);
            let technologies = [];
            try {
                const techRes = await scannerAPI.getTech(domain);
                const raw = techRes.data || [];
                technologies = Array.isArray(raw)
                    ? raw.map(t => typeof t === 'object' ? (t.name || t.raw) : t).filter(Boolean)
                    : [];
                if (technologies.length > 0) {
                    addLog(`STACK DETECTED: ${technologies.join(' · ')}`, 'success');
                } else {
                    addLog('Technology stack not identified', 'dim');
                }
            } catch (_) {
                addLog('Technology detection failed', 'warn');
            }

            // ── Final ────────────────────────────────────────────────────────
            setProgress(100);
            addLog('═══════════════════════════════════', 'dim');
            addLog('RECONNAISSANCE COMPLETE — COMPILING REPORT', 'success');
            addLog('═══════════════════════════════════', 'dim');

            const risk = calcRisk(openPorts);

            setResult({
                domain,
                ip,
                registrar: whois.registrar || 'Unknown',
                expiryDate: whois.expiry || 'Unknown',
                domainStatus: whois.status || 'Unknown',
                subdomains,
                openPorts,
                technologies,
                dnsRecords,
                risk,
            });

        } catch (err) {
            addLog(`FATAL ERROR: ${err.message}`, 'error');
        } finally {
            setScanning(false);
        }
    };

    const { score, label, color } = result?.risk || {};
    const progressColor = progress === 100 ? '#22d3ee' : '#f97316';

    return (
        <div className="animate-in fade-in duration-500">
            <div className="max-w-full space-y-8">

                {/* ── Header ─────────────────────────────────────────────── */}
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-cyan-500 mb-2">
                        <Radio size={16} className={scanning ? 'animate-pulse' : ''} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">
                            {scanning ? 'Mission_Active' : 'Live_Reconnaissance_Terminal'}
                        </span>
                    </div>
                    <h2 className="text-4xl font-black tracking-tighter uppercase italic">
                        Live <span className="text-cyan-500">Scan</span>
                    </h2>
                    <p className="text-slate-400 text-sm font-medium">
                        Real-time OSINT, port scanning, and technology fingerprinting.
                    </p>
                </div>

                {/* ── Scan Form ───────────────────────────────────────────── */}
                <form onSubmit={handleScan} className="flex gap-3">
                    <div className="relative flex-1 max-w-xl">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                            type="text"
                            value={domain}
                            onChange={e => setDomain(e.target.value)}
                            placeholder="Enter target domain (e.g. example.com)"
                            disabled={scanning}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm font-mono focus:border-cyan-500/50 outline-none transition-all placeholder:text-slate-600 disabled:opacity-50"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={scanning || !domain.trim()}
                        className="px-8 py-3.5 bg-cyan-500/10 border border-cyan-500/40 text-cyan-400 rounded-xl font-black text-sm hover:bg-cyan-500/20 transition-all flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed tracking-widest uppercase"
                    >
                        {scanning ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
                        {scanning ? 'Scanning...' : 'Initialize Scan'}
                    </button>
                </form>

                {/* ── Progress Bar ────────────────────────────────────────── */}
                {(scanning || progress > 0) && (
                    <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-mono text-slate-500">
                            <span>Mission Progress</span>
                            <span style={{ color: progressColor }}>{progress}%</span>
                        </div>
                        <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-white/5">
                            <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{
                                    width: `${progress}%`,
                                    backgroundColor: progressColor,
                                    boxShadow: `0 0 12px ${progressColor}`
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* ── Main two-column layout ──────────────────────────────── */}
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

                    {/* Left: Console */}
                    <div className="xl:col-span-3 space-y-5">

                        {/* Live Console */}
                        <div className="bg-slate-950 border border-cyan-500/20 rounded-2xl overflow-hidden shadow-2xl">
                            <div className="bg-slate-900 px-4 py-2.5 border-b border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Terminal size={14} className="text-cyan-400" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tactical_Console_(TCP/OSINT)</span>
                                </div>
                                <div className="flex gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-red-500/60" />
                                    <div className="w-2 h-2 rounded-full bg-yellow-500/60" />
                                    <div className="w-2 h-2 rounded-full bg-green-500/60" />
                                </div>
                            </div>

                            <div ref={logRef} className="p-5 h-80 overflow-y-auto font-mono text-xs space-y-1.5 scrollbar-thin scrollbar-thumb-cyan-500/20">
                                {logs.length === 0 && !scanning && (
                                    <p className="text-slate-700">
                                        {'>'} System ready. Enter a domain and initialize scan.
                                    </p>
                                )}
                                {logs.map(log => (
                                    <div key={log.id} className={`flex gap-3 items-start animate-in slide-in-from-left-3 duration-200 ${LOG_COLORS[log.type] || 'text-slate-300'}`}>
                                        <span className="text-slate-700 shrink-0">[{log.time}]</span>
                                        <span className="flex items-center gap-1.5">
                                            <ChevronRight size={10} className="shrink-0 mt-0.5" />
                                            {log.text}
                                        </span>
                                    </div>
                                ))}
                                {scanning && (
                                    <div className="flex items-center gap-2 text-cyan-500 animate-pulse mt-2">
                                        <span className="w-1.5 h-3.5 bg-cyan-500 inline-block" />
                                    </div>
                                )}
                            </div>

                            <div className="px-5 py-2 bg-slate-900/50 border-t border-white/5 flex items-center justify-between">
                                <span className="text-[9px] text-slate-500 font-bold font-mono">
                                    STATUS: <span className={scanning ? 'text-orange-400' : result ? 'text-green-400' : 'text-slate-600'}>
                                        {scanning ? 'MISSION_ACTIVE' : result ? 'MISSION_COMPLETE' : 'STANDBY'}
                                    </span>
                                </span>
                                <span className="text-[9px] text-slate-500 font-mono">{logs.length} events</span>
                            </div>
                        </div>

                        {/* Open Ports */}
                        {result?.openPorts?.length > 0 && (
                            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-5">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                                    <Wifi size={12} className="text-green-400" /> Open_Ports
                                    <span className="ml-auto text-green-400 font-mono">{result.openPorts.length} detected</span>
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {result.openPorts.map((p, i) => {
                                        const isHigh = [21, 23, 3306].includes(p.port);
                                        return (
                                            <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${isHigh ? 'bg-red-500/5 border-red-500/20' : 'bg-green-500/5 border-green-500/20'}`}>
                                                <span className={`${isHigh ? 'text-red-400' : 'text-green-400'}`}>
                                                    {SERVICE_ICONS[p.service] || <Activity size={16} />}
                                                </span>
                                                <div>
                                                    <p className={`text-xs font-black ${isHigh ? 'text-red-400' : 'text-green-400'}`}>{p.port}</p>
                                                    <p className="text-[10px] text-slate-400">{p.service}</p>
                                                </div>
                                                <span className={`ml-auto text-[8px] font-black px-1.5 py-0.5 rounded border ${isHigh ? 'text-red-400 border-red-500/30 bg-red-500/10' : 'text-green-400 border-green-500/30 bg-green-500/10'}`}>
                                                    {isHigh ? 'HIGH' : 'OPEN'}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Technologies */}
                        {result?.technologies?.length > 0 && (
                            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-5">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                                    <Code2 size={12} className="text-violet-400" /> Tech_Fingerprint
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {result.technologies.map((t, i) => (
                                        <span key={i} className="px-3 py-1 bg-violet-500/10 border border-violet-500/20 text-violet-300 rounded-full text-xs font-bold">
                                            {t}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Info Panels */}
                    <div className="xl:col-span-2 space-y-5">

                        {/* Risk Score */}
                        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 flex flex-col items-center">
                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-4">Mission_Risk_Score</p>
                            <div className="relative w-32 h-32 flex items-center justify-center">
                                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 120 120">
                                    <circle cx="60" cy="60" r="50" fill="none" stroke="#1e293b" strokeWidth="10" />
                                    <circle
                                        cx="60" cy="60" r="50" fill="none"
                                        stroke={result ? color : '#1e293b'}
                                        strokeWidth="10"
                                        strokeDasharray={`${result ? (score / 10) * 314 : 0} 314`}
                                        strokeLinecap="round"
                                        style={{ filter: result ? `drop-shadow(0 0 8px ${color})` : 'none', transition: 'stroke-dasharray 1.2s ease-out' }}
                                    />
                                </svg>
                                <div className="flex flex-col items-center">
                                    <span className="text-3xl font-black" style={{ color: result ? color : '#1e293b' }}>
                                        {result ? score.toFixed(1) : '—'}
                                    </span>
                                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">/ 10.0</span>
                                </div>
                            </div>
                            {result && (
                                <span className="mt-3 px-4 py-1 rounded-full text-xs font-black border"
                                    style={{ color, borderColor: `${color}40`, background: `${color}10` }}>
                                    {label} RISK
                                </span>
                            )}
                            {!result && !scanning && (
                                <p className="text-slate-700 text-[10px] font-mono mt-3">Awaiting mission data</p>
                            )}
                        </div>

                        {/* Target Intelligence */}
                        {result && (
                            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-5 space-y-3">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                    <Shield size={12} className="text-cyan-400" /> Target_Intelligence
                                </h3>
                                {[
                                    { label: 'Domain', value: result.domain, color: 'cyan' },
                                    { label: 'IP Address', value: result.ip, color: 'green' },
                                    { label: 'Registrar', value: result.registrar, color: 'violet' },
                                    { label: 'Expiry Date', value: result.expiryDate, color: 'orange' },
                                    { label: 'Status', value: result.domainStatus?.split(' ')[0] || 'Unknown', color: 'slate' },
                                ].map(row => (
                                    <div key={row.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{row.label}</span>
                                        <span className={`text-xs font-mono font-bold text-${row.color}-400 truncate max-w-[160px] text-right`}>{row.value || '—'}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Subdomains */}
                        {result?.subdomains?.length > 0 && (
                            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-5">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 flex items-center gap-2">
                                    <Globe size={12} className="text-green-400" /> Subdomains
                                    <span className="ml-auto text-[10px] font-mono text-slate-600">{result.subdomains.length}</span>
                                </h3>
                                <div className="space-y-1.5 max-h-52 overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-500/20">
                                    {result.subdomains.map((s, i) => (
                                        <div key={i} className="flex items-center gap-2 text-xs text-slate-300 font-mono py-1 border-b border-white/5 last:border-0">
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                                            {s}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Idle placeholder */}
                        {!result && !scanning && (
                            <div className="bg-slate-900/30 border border-dashed border-white/5 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 min-h-[220px]">
                                <Radio className="text-slate-800" size={36} />
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-700 text-center">
                                    Enter a domain above to<br />start reconnaissance
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ScanPage;
