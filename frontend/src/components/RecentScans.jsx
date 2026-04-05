import React from 'react';
import { Clock, Search, ExternalLink, Globe } from 'lucide-react';

const RecentScans = () => {
    const scans = [
        { target: "amazon.com", type: "OSINT", date: "15m AGO", status: "DONE" },
        { target: "192.168.0.50", type: "PORT_SCAN", date: "2h AGO", status: "DONE" },
        { target: "targetsite.net", type: "BREACH_CHK", date: "YESTERDAY", status: "ERR" },
    ];

    return (
        <div className="space-y-2 py-2">
            {scans.map((scan, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/40 hover:bg-slate-800/80 border border-white/5 hover:border-cyan-500/20 transition-all cursor-pointer group">
                    <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${scan.status === 'DONE' ? 'border-cyan-500/20 bg-cyan-500/5 text-cyan-500' : 'border-red-500/20 bg-red-500/5 text-red-500'
                            }`}>
                            <Globe size={14} />
                        </div>
                        <div>
                            <p className="text-[11px] font-bold text-white group-hover:text-cyan-400 transition-colors uppercase leading-none">{scan.target}</p>
                            <p className="text-[9px] font-mono text-slate-600 mt-1 uppercase">{scan.type}</p>
                        </div>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] font-black text-slate-700 uppercase tracking-tighter">{scan.date}</span>
                        <ExternalLink size={10} className="text-slate-800 group-hover:text-cyan-600 mt-1 transition-colors" />
                    </div>
                </div>
            ))}
            <div className="mt-2 text-center">
                <button className="text-[9px] font-black text-cyan-600 hover:text-cyan-400 uppercase tracking-[0.2em] transition-colors">
                    View Full Mission History
                </button>
            </div>
        </div>
    );
};

export default RecentScans;
