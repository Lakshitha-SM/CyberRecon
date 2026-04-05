import React, { useState, useEffect } from 'react';
import { Cpu, Wifi, AlertTriangle, CheckCircle, WifiOff, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const IotStatusWidget = () => {
    const [status, setStatus] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetch = async () => {
            try {
                const res = await api.get('/iot-status');
                setStatus(res.data);
            } catch (_) {
                setStatus({ status: 'offline' });
            }
        };
        fetch();
        const t = setInterval(fetch, 10000);
        return () => clearInterval(t);
    }, []);

    const online = status?.status === 'active';

    return (
        <div
            onClick={() => navigate('/iot-monitor')}
            className="group cursor-pointer bg-slate-900/90 hover:bg-slate-900 border border-cyan-500/20 hover:border-cyan-500/40 rounded-2xl p-5 transition-all duration-300 shadow-xl"
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Cpu size={14} className="text-cyan-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">IoT_Hardware_Status</span>
                </div>
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${online ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${online ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                    <span className="text-[9px] font-black uppercase tracking-widest">{online ? 'ONLINE' : 'OFFLINE'}</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {[
                    { icon: <Wifi size={14} />, label: 'Networks', value: status?.networkCount ?? '—', color: 'cyan' },
                    { icon: <Activity size={14} />, label: 'Signal', value: status?.signal ? `${status.signal}dBm` : '—', color: 'violet' },
                    { icon: online ? <CheckCircle size={14} /> : <WifiOff size={14} />, label: 'NodeMCU', value: status?.ip || '—', color: online ? 'green' : 'slate' },
                    { icon: <AlertTriangle size={14} />, label: 'Threats', value: status?.threat?.toUpperCase() || 'NONE', color: status?.threat !== 'none' ? 'red' : 'green' },
                ].map(c => (
                    <div key={c.label} className={`flex items-center gap-2 p-2.5 bg-slate-950/50 rounded-xl border border-${c.color}-500/10`}>
                        <span className={`text-${c.color}-400`}>{c.icon}</span>
                        <div>
                            <p className={`text-xs font-black text-${c.color}-400`}>{c.value}</p>
                            <p className="text-[8px] text-slate-600 uppercase tracking-widest">{c.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            <p className="text-[9px] text-slate-600 font-mono mt-3 text-center group-hover:text-cyan-500/50 transition-colors">
                Click to open IoT Monitor →
            </p>
        </div>
    );
};

export default IotStatusWidget;
