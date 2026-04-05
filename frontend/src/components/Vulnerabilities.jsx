import React from 'react';
import { ShieldAlert, AlertTriangle, AlertCircle, Terminal } from 'lucide-react';

const Vulnerabilities = ({ data }) => {
    const threats = data && data.length > 0 ? data.map(v => ({
        severity: v.severity,
        text: v.title,
        target: v.description,
        time: 'Just Now'
    })) : [
        { severity: 'INFO', text: 'Analyzing Network...', target: 'Scanning Ports', time: 'Active' }
    ];

    const getSevStyle = (s) => {
        if (s === 'CRITICAL') return 'bg-red-500/10 text-red-500 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.1)]';
        if (s === 'HIGH') return 'bg-orange-500/10 text-orange-500 border-orange-500/30';
        if (s === 'MEDIUM') return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30';
        return 'bg-blue-500/10 text-blue-500 border-blue-500/30';
    };

    return (
        <div className="space-y-3 py-2">
            {threats.map((threat, index) => (
                <div key={index} className="p-3 bg-slate-950/60 rounded-xl border border-white/5 hover:border-slate-700 transition-all flex flex-col gap-2 group">
                    <div className="flex items-center justify-between">
                        <span className={`text-[8px] font-black px-2 py-0.5 rounded border ${getSevStyle(threat.severity)} tracking-[0.2em]`}>
                            {threat.severity}
                        </span>
                        <span className="text-[8px] font-bold text-slate-700 uppercase">{threat.time}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-slate-900 border ${threat.severity === 'CRITICAL' ? 'border-red-500/20 text-red-500' : 'border-slate-800 text-slate-400'}`}>
                            <AlertCircle size={16} />
                        </div>
                        <div className="flex-1">
                            <p className="text-[11px] font-black text-white group-hover:text-cyan-400 transition-colors uppercase leading-tight">{threat.text}</p>
                            <div className="flex items-center gap-1 mt-1 text-[9px] font-mono text-slate-500">
                                <Terminal size={10} />
                                <span>TARGET: {threat.target}</span>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Vulnerabilities;
