import React from 'react';
import { Radio, Lock, AlertTriangle } from 'lucide-react';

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

const NearbyNetworks = ({ networks }) => {
    return (
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-5">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                <Radio size={12} className="text-violet-400" /> Nearby_WiFi_Networks
                <span className="ml-auto font-mono text-slate-600">{networks?.length || 0}</span>
            </h3>
            {!networks || networks.length === 0 ? (
                <p className="text-slate-600 text-xs font-mono">Awaiting NodeMCU scan data...</p>
            ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-500/20">
                    {networks.sort((a, b) => b.rssi - a.rssi).map((net, i) => {
                        const sig = rssiLabel(net.rssi);
                        return (
                            <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${net.risky ? 'bg-red-500/5 border-red-500/20' : 'bg-slate-800/50 border-white/5'}`}>
                                <SignalBars rssi={net.rssi} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-slate-200 truncate">{net.ssid || '(Hidden)'}</p>
                                    <p className="text-[9px] text-slate-500 font-mono">
                                        {net.rssi} dBm · {sig.label}
                                        {net.riskReason && <span className="text-red-400 ml-2">[{net.riskReason}]</span>}
                                    </p>
                                </div>
                                {net.risky && <AlertTriangle size={12} className="text-red-400 shrink-0" />}
                                {net.risky && (
                                    <span className="text-[8px] font-black text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded">RISKY NETWORK</span>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default NearbyNetworks;
