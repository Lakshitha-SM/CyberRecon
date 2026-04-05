import React from 'react';
import { Target, Server, ShieldCheck, MapPin } from 'lucide-react';

const TargetInfo = ({ data, target, dns }) => {
    const ipAddress = dns?.A?.[0] || 'Resolving...';

    return (
        <div className="space-y-4 py-2">
            <div className="flex items-center justify-between p-3 bg-slate-950/50 rounded-lg border border-white/5 hover:border-cyan-500/20 transition-all">
                <div className="flex items-center gap-3">
                    <div className="bg-slate-800 p-2 rounded-lg text-cyan-500">
                        <Target size={16} />
                    </div>
                    <div>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Target Domain</p>
                        <p className="text-xs font-mono font-bold text-white uppercase">{target || 'No Domain'}</p>
                    </div>
                </div>
                <div className={`text-[10px] font-mono ${target ? 'text-cyan-400' : 'text-slate-600'} bg-cyan-500/5 px-2 py-0.5 rounded border border-cyan-500/10`}>
                    {target ? 'RESOLVED' : 'AWAITING'}
                </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-slate-950/50 rounded-lg border border-white/5">
                <div className="bg-slate-800 p-2 rounded-lg text-cyan-500">
                    <Server size={16} />
                </div>
                <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">IP Address</p>
                    <p className="text-xs font-mono font-bold text-white">{ipAddress}</p>
                </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-slate-950/50 rounded-lg border border-white/5">
                <div className="bg-slate-800 p-2 rounded-lg text-cyan-500">
                    <ShieldCheck size={16} />
                </div>
                <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Registrar</p>
                    <p className="text-xs font-mono font-bold text-white truncate max-w-[150px]">{data?.registrar || 'N/A'}</p>
                </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-slate-950/50 rounded-lg border border-white/5">
                <div className="bg-slate-800 p-2 rounded-lg text-cyan-500">
                    <ShieldCheck size={16} />
                </div>
                <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Expiry Date</p>
                    <p className="text-xs font-mono font-bold text-white">{data?.expiry || 'N/A'}</p>
                </div>
            </div>
        </div>
    );
};

export default TargetInfo;
