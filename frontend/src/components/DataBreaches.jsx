import React from 'react';
import { Database, AlertTriangle, Key, ShieldX } from 'lucide-react';

const DataBreaches = ({ data }) => {
    const breaches = data || [
        { service: "Analyzing...", date: "-", emails: "0", severity: "INFO" }
    ];

    return (
        <div className="space-y-3 py-2">
            {breaches.map((b, i) => (
                <div key={i} className={`p-3 rounded-xl border border-white/5 transition-all flex flex-col gap-2 group cursor-pointer ${b.severity === 'CRITICAL' ? 'bg-red-500/5 hover:border-red-500/30' : 'bg-slate-950/60 hover:border-cyan-400/30'
                    }`}>
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <ShieldX size={14} className={b.severity === 'CRITICAL' ? 'text-red-500' : 'text-slate-500'} />
                            <span className="text-[11px] font-black text-white group-hover:text-cyan-400 transition-colors uppercase">{b.service}</span>
                        </div>
                        <span className="text-[8px] font-bold text-slate-600 uppercase italic">{b.date}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-slate-500">
                            <Key size={10} />
                            <span className="text-[10px] font-mono"><b className="text-slate-300">{b.emails}</b> records exposed</span>
                        </div>
                        <div className={`px-2 py-0.5 rounded text-[8px] font-black ${b.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-500' :
                            b.severity === 'HIGH' ? 'bg-orange-500/10 text-orange-500' :
                                'bg-slate-800 text-slate-400'
                            }`}>
                            {b.severity}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default DataBreaches;
