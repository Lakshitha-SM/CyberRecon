import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
    Cpu, Wifi, WifiOff, Shield, AlertTriangle, CheckCircle,
    RefreshCw, Signal
} from 'lucide-react';
import DeviceInfoCard from '../components/iot/DeviceInfoCard';
import LiveConsole from '../components/iot/LiveConsole';
import NearbyNetworks from '../components/iot/NearbyNetworks';

const REFRESH_MS = 5000;

const IoTSecurityMonitor = () => {
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchStatus = async () => {
        try {
            const res = await api.get('/iot-status');
            setStatus(res.data);
        } catch (err) {
            console.error("Fetch Error:", err);
            setStatus({ status: 'offline', message: 'Connection Error' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
        const t = setInterval(fetchStatus, REFRESH_MS);
        return () => clearInterval(t);
    }, []);

    // Accept either `status === 'active'` (nodemcuController) or direct `online: true` (iotController)
    const isOnline = status?.status === 'active' || status?.online === true;
    const networks = status?.networks || [];
    const logs = status?.logs || []; // Backend likely manages logs in the model
    const threatLevel = status?.threat || 'none';

    return (
        <div className="animate-in fade-in duration-500">
            <div className="max-w-full space-y-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-cyan-500 mb-2">
                            <Cpu size={16} />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Hardware_Intelligence_Module</span>
                        </div>
                        <h2 className="text-4xl font-black tracking-tighter uppercase italic">
                            NodeMCU <span className="text-cyan-500">Monitor</span>
                        </h2>
                        <p className="text-slate-400 text-sm font-medium">Real-time NodeMCU hardware monitoring and wireless threat detection.</p>
                    </div>
                    <button onClick={fetchStatus}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-white/10 rounded-xl text-cyan-400 text-xs font-bold hover:border-cyan-500/30 transition-all">
                        <RefreshCw size={14} /> Refresh
                    </button>
                </div>

                {/* Status Bar */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        {
                            label: 'NodeMCU Status',
                            value: isOnline ? 'ONLINE' : 'OFFLINE',
                            icon: isOnline ? <CheckCircle size={20} /> : <WifiOff size={20} />,
                            color: isOnline ? 'green' : 'red',
                            sub: status?.ip || '—'
                        },
                        { label: 'WiFi Signal', value: status?.signal ? `${status.signal} dBm` : '—', icon: <Signal size={20} />, color: 'cyan', sub: status?.ssid || '—' },
                        { label: 'Networks Found', value: networks.length, icon: <Wifi size={20} />, color: 'violet', sub: 'nearby SSIDs' },
                        { label: 'Threat Level', value: threatLevel.toUpperCase(), icon: <Shield size={20} />, color: threatLevel !== 'none' ? 'red' : 'green', sub: threatLevel !== 'none' ? '⚠ Action needed' : 'System Secure' },
                    ].map(card => (
                        <div key={card.label} className={`bg-slate-900/60 border border-${card.color}-500/20 rounded-2xl p-5`}>
                            <div className={`text-${card.color}-400 mb-3`}>{card.icon}</div>
                            <p className={`text-2xl font-black text-${card.color}-400`}>{card.value}</p>
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-0.5">{card.label}</p>
                            <p className="text-[10px] font-mono text-slate-600 mt-1 truncate">{card.sub}</p>
                        </div>
                    ))}
                </div>

                {/* Alerts */}
                {(threatLevel !== 'none' || !isOnline) && (
                    <div className={`rounded-2xl border p-5 ${threatLevel !== 'none' ? 'bg-red-500/5 border-red-500/20' : 'bg-yellow-500/5 border-yellow-500/20'}`}>
                        <div className="flex items-center gap-3 mb-3">
                            <AlertTriangle size={18} className={threatLevel !== 'none' ? 'text-red-400' : 'text-yellow-400'} />
                            <h3 className="font-black text-sm uppercase tracking-widest text-slate-300">
                                {isOnline ? 'IoT Security Alert Detected' : 'NodeMCU Offline – Waiting for hardware heartbeat'}
                            </h3>
                        </div>
                        {!isOnline && (
                            <p className="text-yellow-400 text-sm font-mono">{status?.message || 'No heartbeat received in the last 30 seconds.'}</p>
                        )}
                        {threatLevel !== 'none' && (
                            <p className="text-red-400 text-sm font-mono">⚠ Warning: Suspicious wireless activity or risky network detected by hardware scanner.</p>
                        )}
                    </div>
                )}

                {/* Main Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                    <div className="xl:col-span-2 space-y-5">
                        <DeviceInfoCard status={status} />
                        <NearbyNetworks networks={networks} />
                    </div>
                    <div className="xl:col-span-3 space-y-5">
                        <LiveConsole logs={logs} isOnline={isOnline} />
                    </div>
                </div>

                {/* Empty state fallback */}
                {!loading && !isOnline && (
                    <div className="py-16 text-center border-2 border-dashed border-white/5 rounded-3xl">
                        <Cpu className="mx-auto text-slate-800 mb-4" size={48} />
                        <p className="text-slate-500 font-black text-sm uppercase tracking-widest">No NodeMCU Device Connected</p>
                        <p className="text-slate-700 text-xs font-mono mt-2">Connecting to real hardware telemetry... Awaiting POST to /api/nodemcu/heartbeat</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default IoTSecurityMonitor;
