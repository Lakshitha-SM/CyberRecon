import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import {
    Cpu, Wifi, WifiOff, Shield, AlertTriangle, CheckCircle,
    Activity, Radio, Terminal, ChevronRight, RefreshCw,
    Smartphone, Server, Globe, Lock, Zap, Signal
} from 'lucide-react';

const REFRESH_MS = 8000;

const LOG_COLORS = {
    info: 'text-cyan-400',
    success: 'text-green-400',
    warn: 'text-yellow-400',
    alert: 'text-red-400',
};

const rssiLabel = (rssi) => {
    if (rssi >= -50) return { label: 'Excellent', bars: 4, color: 'text-green-400' };
    if (rssi >= -65) return { label: 'Good', bars: 3, color: 'text-cyan-400' };
    if (rssi >= -75) return { label: 'Fair', bars: 2, color: 'text-yellow-400' };
    return { label: 'Weak', bars: 1, color: 'text-red-400' };
};

const SignalBars = ({ rssi }) => {
    const { bars, color } = rssiLabel(rssi);
    return (
        <div className="flex items-end gap-0.5 h-4">
            {[1, 2, 3, 4].map(b => (
                <div key={b} className={`w-1 rounded-sm ${b <= bars ? color.replace('text-', 'bg-') : 'bg-slate-700'}`}
                    style={{ height: `${b * 4}px` }} />
            ))}
        </div>
    );
};

const IotMonitor = () => {
    const [status, setStatus] = useState(null);
    const [devices, setDevices] = useState([]);
    const [networks, setNetworks] = useState([]);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const logRef = useRef(null);

    const fetchAll = async () => {
        try {
            const [s, d, n, l] = await Promise.all([
                api.get('/iot/status'),
                api.get('/iot/devices'),
                api.get('/iot/networks'),
                api.get('/iot/logs'),
            ]);
            setStatus(s.data);
            setDevices(d.data || []);
            setNetworks(n.data || []);
            setLogs(l.data || []);
        } catch (err) {
            setStatus({ online: false });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAll();
        const t = setInterval(fetchAll, REFRESH_MS);
        return () => clearInterval(t);
    }, []);

    useEffect(() => {
        if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    }, [logs]);

    const alertCount = status?.alertCount || 0;
    const isOnline = status?.online || false;

    return (
        <div className="min-h-screen bg-slate-950 text-white pt-24 pl-72 pr-8 pb-12 animate-in fade-in duration-500">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* ── Header ─────────────────────────────────────────────── */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-cyan-500 mb-2">
                            <Cpu size={16} />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Hardware_Intelligence_Module</span>
                        </div>
                        <h2 className="text-4xl font-black tracking-tighter uppercase italic">
                            IoT Security <span className="text-cyan-500">Monitor</span>
                        </h2>
                        <p className="text-slate-400 text-sm font-medium">Real-time ESP32 hardware monitoring and network threat detection.</p>
                    </div>
                    <button onClick={fetchAll}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-white/10 rounded-xl text-cyan-400 text-xs font-bold hover:border-cyan-500/30 transition-all">
                        <RefreshCw size={14} /> Refresh
                    </button>
                </div>

                {/* ── Status Bar ─────────────────────────────────────────── */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        {
                            label: 'ESP32 Status',
                            value: isOnline ? 'ONLINE' : 'OFFLINE',
                            icon: isOnline ? <CheckCircle size={20} /> : <WifiOff size={20} />,
                            color: isOnline ? 'green' : 'red',
                            sub: status?.ip || '—'
                        },
                        { label: 'WiFi Signal', value: status ? `${status.rssi || 0} dBm` : '—', icon: <Signal size={20} />, color: 'cyan', sub: status?.ssid || '—' },
                        { label: 'Networks Found', value: networks.length, icon: <Wifi size={20} />, color: 'violet', sub: 'nearby SSIDs' },
                        { label: 'Suspicious Alerts', value: alertCount, icon: <AlertTriangle size={20} />, color: alertCount > 0 ? 'red' : 'green', sub: alertCount > 0 ? 'Action needed' : 'All clear' },
                    ].map(card => (
                        <div key={card.label} className={`bg-slate-900/60 border border-${card.color}-500/20 rounded-2xl p-5`}>
                            <div className={`text-${card.color}-400 mb-3`}>{card.icon}</div>
                            <p className={`text-2xl font-black text-${card.color}-400`}>{card.value}</p>
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-0.5">{card.label}</p>
                            <p className="text-[10px] font-mono text-slate-600 mt-1 truncate">{card.sub}</p>
                        </div>
                    ))}
                </div>

                {/* ── Alerts ─────────────────────────────────────────────── */}
                {status && (status.alertCount > 0 || !isOnline) && (
                    <div className={`rounded-2xl border p-5 ${isOnline && alertCount > 0 ? 'bg-red-500/5 border-red-500/20' : 'bg-yellow-500/5 border-yellow-500/20'}`}>
                        <div className="flex items-center gap-3 mb-3">
                            <AlertTriangle size={18} className={alertCount > 0 ? 'text-red-400' : 'text-yellow-400'} />
                            <h3 className="font-black text-sm uppercase tracking-widest text-slate-300">
                                {isOnline ? 'Suspicious Activity Detected' : 'ESP32 Device Offline'}
                            </h3>
                        </div>
                        {!isOnline && (
                            <p className="text-yellow-400 text-sm font-mono">No heartbeat received in the last 30 seconds. Check ESP32 connection.</p>
                        )}
                        {alertCount > 0 && (
                            <div className="space-y-2 mt-2">
                                {logs.filter(l => l.level === 'alert' || l.level === 'warn').slice(0, 5).map((l, i) => (
                                    <div key={i} className="flex items-start gap-2 text-xs">
                                        <ChevronRight size={12} className="text-red-400 mt-0.5 shrink-0" />
                                        <span className="text-red-300 font-mono">{l.message}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ── Main Grid ──────────────────────────────────────────── */}
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

                    {/* Left col — Networks + ESP32 Info */}
                    <div className="xl:col-span-2 space-y-5">

                        {/* ESP32 Device Info */}
                        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-5">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                                <Cpu size={12} className="text-cyan-400" /> ESP32_Device_Info
                            </h3>
                            {[
                                { label: 'Device Name', value: status?.device || 'ESP32' },
                                { label: 'IP Address', value: status?.ip || '—' },
                                { label: 'MAC Address', value: status?.mac || '—' },
                                { label: 'WiFi SSID', value: status?.ssid || '—' },
                                { label: 'Signal', value: status?.rssi ? `${status.rssi} dBm` : '—' },
                                { label: 'Firmware', value: status?.firmwareVersion || '1.0.0' },
                                { label: 'Last Seen', value: status?.lastSeen ? new Date(status.lastSeen).toLocaleTimeString() : '—' },
                            ].map(r => (
                                <div key={r.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{r.label}</span>
                                    <span className="text-xs font-mono text-cyan-400 truncate max-w-[140px] text-right">{r.value}</span>
                                </div>
                            ))}
                        </div>

                        {/* Nearby WiFi Networks */}
                        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-5">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                                <Radio size={12} className="text-violet-400" /> Nearby_WiFi_Networks
                                <span className="ml-auto font-mono text-slate-600">{networks.length}</span>
                            </h3>
                            {networks.length === 0 ? (
                                <p className="text-slate-600 text-xs font-mono">Awaiting ESP32 scan data...</p>
                            ) : (
                                <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-500/20">
                                    {networks.sort((a, b) => b.rssi - a.rssi).map((net, i) => {
                                        const sig = rssiLabel(net.rssi);
                                        return (
                                            <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${net.ssid?.toLowerCase().includes('free') || !net.encrypted ? 'bg-red-500/5 border-red-500/20' : 'bg-slate-800/50 border-white/5'}`}>
                                                <SignalBars rssi={net.rssi} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-bold text-slate-200 truncate">{net.ssid || '(Hidden)'}</p>
                                                    <p className="text-[9px] text-slate-500 font-mono">{net.rssi} dBm · {sig.label}</p>
                                                </div>
                                                {!net.encrypted && <Lock size={12} className="text-red-400 shrink-0" />}
                                                {(net.ssid?.toLowerCase().includes('free') || !net.encrypted) && (
                                                    <span className="text-[8px] font-black text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded">RISKY</span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right col — Console + Devices */}
                    <div className="xl:col-span-3 space-y-5">

                        {/* Live Console */}
                        <div className="bg-slate-950 border border-cyan-500/20 rounded-2xl overflow-hidden shadow-2xl">
                            <div className="bg-slate-900 px-4 py-2.5 border-b border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Terminal size={14} className="text-cyan-400" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ESP32_Live_Console</span>
                                    {isOnline && <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse ml-1" />}
                                </div>
                                <span className="text-[9px] font-mono text-slate-600">{logs.length} events</span>
                            </div>
                            <div ref={logRef} className="p-5 h-64 overflow-y-auto font-mono text-xs space-y-1.5 scrollbar-thin scrollbar-thumb-cyan-500/20">
                                {logs.length === 0 ? (
                                    <p className="text-slate-700">{'>'} Awaiting ESP32 connection...</p>
                                ) : (
                                    [...logs].reverse().map((log, i) => (
                                        <div key={i} className={`flex gap-3 items-start animate-in slide-in-from-left-2 duration-200 ${LOG_COLORS[log.level] || 'text-slate-400'}`}>
                                            <span className="text-slate-700 shrink-0">
                                                [{log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : '--:--:--'}]
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <ChevronRight size={10} className="shrink-0 mt-0.5" />
                                                {log.message}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Connected Devices */}
                        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-5">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                                <Wifi size={12} className="text-green-400" /> Connected_Devices
                                <span className="ml-auto font-mono text-slate-600">{devices.length}</span>
                            </h3>
                            {devices.length === 0 ? (
                                <p className="text-slate-600 text-xs font-mono">No devices reported by ESP32 yet.</p>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {devices.map((dev, i) => (
                                        <div key={i} className={`p-4 rounded-xl border transition-all ${dev.suspicious ? 'bg-red-500/5 border-red-500/25 hover:border-red-500/50' : 'bg-slate-800/50 border-white/5 hover:border-cyan-500/20'}`}>
                                            <div className="flex items-start justify-between mb-2">
                                                <div className={`p-2 rounded-lg ${dev.suspicious ? 'bg-red-500/10 text-red-400' : 'bg-cyan-500/10 text-cyan-400'}`}>
                                                    <Smartphone size={16} />
                                                </div>
                                                <span className={`text-[8px] font-black px-2 py-0.5 rounded border ${dev.suspicious ? 'text-red-400 border-red-500/30 bg-red-500/10' : 'text-green-400 border-green-500/30 bg-green-500/10'}`}>
                                                    {dev.suspicious ? '⚠ UNKNOWN' : '✓ KNOWN'}
                                                </span>
                                            </div>
                                            <p className="text-xs font-bold text-slate-200 font-mono">{dev.ip || '—'}</p>
                                            <p className="text-[10px] text-slate-500 font-mono mt-0.5">{dev.mac || '—'}</p>
                                            {dev.vendor && <p className="text-[10px] text-slate-600 mt-0.5">{dev.vendor}</p>}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                    </div>
                </div>

                {/* ── Empty state ─────────────────────────────────────────── */}
                {!loading && !status?.online && networks.length === 0 && (
                    <div className="py-16 text-center border-2 border-dashed border-white/5 rounded-3xl">
                        <Cpu className="mx-auto text-slate-800 mb-4" size={48} />
                        <p className="text-slate-500 font-black text-sm uppercase tracking-widest">No ESP32 Device Connected</p>
                        <p className="text-slate-700 text-xs font-mono mt-2">Flash the ESP32 firmware and connect it to the same network.</p>
                        <p className="text-slate-700 text-xs font-mono">POST endpoint: <span className="text-cyan-600">http://&lt;server-ip&gt;:5000/api/iot/update</span></p>
                    </div>
                )}

            </div>
        </div>
    );
};

export default IotMonitor;
