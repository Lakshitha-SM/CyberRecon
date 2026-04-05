import React from 'react';
import { Database, Plus, ChevronRight } from 'lucide-react';

const Subdomains = ({ data }) => {
    const subdomains = data || [
        "mail.target.com",
        "dev.target.com",
        "api.target.com"
    ];

    return (
        <div className="space-y-2 py-2">
            {subdomains.map((sub, index) => (
                <div
                    key={index}
                    className="flex items-center justify-between p-2 rounded bg-slate-950/40 hover:bg-slate-800 border border-white/5 hover:border-cyan-500/30 transition-all cursor-pointer group"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_5px_#22d3ee]"></div>
                        <span className="text-[11px] font-mono text-slate-300 group-hover:text-cyan-400 transition-colors uppercase">{sub}</span>
                    </div>
                    <ChevronRight size={12} className="text-slate-700 group-hover:text-cyan-500 transition-all group-hover:translate-x-1" />
                </div>
            ))}
            <button className="w-full mt-2 py-2 border border-dashed border-cyan-500/20 rounded-lg text-[10px] font-bold text-slate-600 hover:text-cyan-500 hover:border-cyan-500/40 hover:bg-cyan-500/5 transition-all flex items-center justify-center gap-2">
                <Plus size={12} />
                ENUMERATE MORE
            </button>
        </div>
    );
};

export default Subdomains;
