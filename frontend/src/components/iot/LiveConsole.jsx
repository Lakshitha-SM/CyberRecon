import React, { useRef, useEffect } from 'react';
import { Terminal, ChevronRight } from 'lucide-react';

const LOG_COLORS = {
    info: 'text-cyan-400',
    success: 'text-green-400',
    warn: 'text-yellow-400',
    alert: 'text-red-400',
};

const LiveConsole = ({ logs, isOnline }) => {
    const logRef = useRef(null);

    useEffect(() => {
        if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    }, [logs]);

    return (
        <div className="bg-slate-950 border border-cyan-500/20 rounded-2xl overflow-hidden shadow-2xl">
            <div className="bg-slate-900 px-4 py-2.5 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Terminal size={14} className="text-cyan-400" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">NodeMCU_Live_Console</span>
                    {isOnline && <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse ml-1" />}
                </div>
                <span className="text-[9px] font-mono text-slate-600">{logs?.length || 0} events</span>
            </div>
            <div ref={logRef} className="p-5 h-64 overflow-y-auto font-mono text-xs space-y-1.5 scrollbar-thin scrollbar-thumb-cyan-500/20">
                {!logs || logs.length === 0 ? (
                    <p className="text-slate-700">{'>'} Awaiting NodeMCU connection...</p>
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
    );
};

export default LiveConsole;
