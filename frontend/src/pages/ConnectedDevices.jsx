import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
    Wifi, Server, Database, Globe, Terminal, Lock, Cpu,
    Search, RefreshCw, Loader2, AlertCircle, Activity
} from 'lucide-react';


const SERVICE_ICONS = {
    HTTP: <Globe size={20} />,
    HTTPS: <Lock size={20} />,
    SSH: <Terminal size={20} />,
    FTP: <Server size={20} />,
    MySQL: <Database size={20} />,
    'HTTP-Alt': <Wifi size={20} />,
    POP3: <Cpu size={20} />,
};

const RISK_MAP = {
    21: 'HIGH', 23: 'HIGH', 3306: 'HIGH',
    22: 'MEDIUM', 8080: 'MEDIUM', 110: 'MEDIUM',
    80: 'LOW', 443: 'LOW',
};

const ConnectedDevices = () => {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchDevices = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get(`/devices`);
            setDevices(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Fetch Error:", err);
            setError('Failed to load devices: ' + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    const runNetworkScan = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.post(`/devices/scan`);
            setDevices(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Scan Error:", err);
            setError('Network scan failed. Please check backend connection.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDevices();
    }, []);

    const openPortTotal = devices.reduce((acc, dev) => acc + (dev.openPorts?.length || 0), 0);
    const highRiskNodes = devices.filter(d => d.openPorts?.some(p => [21, 23, 3306].includes(p))).length;

    return (
        <div className="animate-in fade-in duration-500">
            <div className="max-w-full space-y-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-green-500 mb-2">
                            <Wifi size={16} />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Network_Topology_Map</span>
                        </div>
                        <h2 className="text-4xl font-black tracking-tighter uppercase italic">
                            Connected <span className="text-green-500">Devices</span>
                        </h2>
                        <p className="text-slate-400 text-sm font-medium">Real-time reconnaissance of active nodes on the 192.168.1.0/24 subnet.</p>
                    </div>
                    <button
                        onClick={runNetworkScan}
                        disabled={loading || JSON.parse(localStorage.getItem('user') || '{}').role === 'viewer'}
                        title={JSON.parse(localStorage.getItem('user') || '{}').role === 'viewer' ? "Analyst clearance required" : "Scan Network"}
                        className="px-6 py-3 bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl font-bold text-sm hover:bg-green-500/20 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed uppercase font-mono tracking-tighter">
                        {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                        {loading ? 'Commencing Recon...' : (JSON.parse(localStorage.getItem('user') || '{}').role === 'viewer' ? 'UNAUTHORIZED' : 'Scan Network')}
                    </button>
                </div>

                {error && <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm"><AlertCircle size={18} />{error}</div>}

                {loading && (
                    <div className="flex flex-col items-center justify-center py-32 gap-4">
                        <Loader2 className="text-green-500 animate-spin" size={32} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Mapping local network topology...</span>
                    </div>
                )}

                {!loading && devices.length > 0 && (
                    <div className="space-y-6">
                        {/* Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                                { label: 'Active Nodes', value: devices.length, color: 'cyan', icon: <Cpu size={16} /> },
                                { label: 'Open Ports', value: openPortTotal, color: 'green', icon: <Globe size={16} /> },
                                { label: 'High Risk', value: highRiskNodes, color: 'red', icon: <AlertCircle size={16} /> },
                            ].map(s => (
                                <div key={s.label} className={`bg-slate-900/60 border border-${s.color}-500/20 rounded-2xl p-5 flex items-center justify-between`}>
                                    <div>
                                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">{s.label}</p>
                                        <p className={`text-3xl font-black text-${s.color}-400 tracking-tighter`}>{s.value}</p>
                                    </div>
                                    <div className={`p-3 bg-${s.color}-500/10 rounded-xl text-${s.color}-400`}>{s.icon}</div>
                                </div>
                            ))}
                        </div>

                        {/* Device Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {devices.map((dev, i) => {
                                const isOnline = dev.status === 'online';
                                const ports = dev.openPorts || [];
                                return (
                                    <div key={i} className={`group bg-slate-900/60 border ${isOnline ? 'border-green-500/20 hover:border-green-500/40' : 'border-slate-700/30'} rounded-2xl p-5 transition-all hover:shadow-xl relative overflow-hidden`}>
                                        <div className="flex items-start justify-between mb-4 relative z-10">
                                            <div className="p-3 rounded-xl border bg-slate-800 border-white/5 text-cyan-400">
                                                {dev.hostname === 'Router' ? <Globe size={20} /> : <Cpu size={20} />}
                                            </div>
                                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border bg-green-500/10 border-green-500/30 text-green-400">
                                                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                                <span className="text-[9px] font-black uppercase tracking-widest">ONLINE</span>
                                            </div>
                                        </div>

                                        <div className="relative z-10 space-y-2">
                                            <div>
                                                <h4 className="font-black text-white text-lg tracking-tight">{dev.hostname}</h4>
                                                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">{dev.vendor}</p>
                                            </div>

                                            <div className="space-y-1">
                                                <div className="flex justify-between text-[11px] font-mono">
                                                    <span className="text-slate-500">IP ADDR:</span>
                                                    <span className="text-cyan-400">{dev.ip}</span>
                                                </div>
                                                <div className="flex justify-between text-[11px] font-mono">
                                                    <span className="text-slate-500">MAC ADDR:</span>
                                                    <span className="text-slate-400">{dev.mac}</span>
                                                </div>
                                            </div>

                                            <div className="pt-3 border-t border-white/5">
                                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">Exposed Ports</span>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {ports.length > 0 ? ports.map(p => (
                                                        <span key={p} className="text-[9px] font-mono font-bold bg-green-500/10 border border-green-500/30 text-green-400 px-1.5 py-0.5 rounded">
                                                            {p}
                                                        </span>
                                                    )) : (
                                                        <span className="text-[9px] font-mono text-slate-600 italic">No open ports detected</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {!loading && devices.length === 0 && !error && (
                    <div className="py-32 text-center border-2 border-dashed border-white/5 rounded-3xl">
                        <Wifi className="mx-auto text-slate-800 mb-4" size={48} />
                        <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.4em]">No devices detected on the network.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

function getDeviceType(port) {
    const m = { 80: 'Web Server', 443: 'Secure Web Server', 22: 'SSH Gateway', 21: 'FTP Server', 3306: 'Database Server', 8080: 'App Server', 110: 'Mail Server' };
    return m[port] || 'Network Node';
}

export default ConnectedDevices;
