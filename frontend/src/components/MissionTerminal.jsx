import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Shield, Zap, Search, Database, Globe } from 'lucide-react';

const MissionTerminal = ({ isScanning, target, currentStage, results }) => {
    const [logs, setLogs] = useState([]);
    const scrollRef = useRef(null);
    const loggedPorts = useRef(new Set());

    useEffect(() => {
        if (!isScanning) {
            setLogs([]);
            loggedPorts.current = new Set();
            return;
        }

        if (currentStage) {
            setLogs(prev => {
                if (prev.length > 0 && prev[prev.length - 1].text === currentStage) return prev;
                return [...prev, {
                    type: 'info',
                    icon: <Search size={12} />,
                    text: currentStage,
                    id: `stage-${Date.now()}`
                }];
            });
        }

        // Add granular port logs if available in results
        if (results?.openPorts?.length > 0) {
            results.openPorts.forEach(p => {
                if (!loggedPorts.current.has(p.port)) {
                    loggedPorts.current.add(p.port);
                    setLogs(prev => [...prev, {
                        type: 'success',
                        icon: <Zap size={12} />,
                        text: `PORT ${p.port} OPEN (${p.service})`,
                        id: `port-${p.port}-${Date.now()}`
                    }]);
                }
            });
        }
    }, [isScanning, currentStage, results]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    if (!isScanning && logs.length === 0) return null;

    return (
        <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="bg-slate-900 px-4 py-2 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Terminal size={14} className="text-cyan-400" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tactical_Mission_Log</span>
                </div>
                <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500/50" />
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/50" />
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500/50" />
                </div>
            </div>
            <div
                ref={scrollRef}
                className="p-4 h-48 overflow-y-auto font-mono text-[11px] space-y-2 scrollbar-thin scrollbar-thumb-cyan-500/20"
            >
                {logs.map((log) => (
                    <div key={log.id} className="flex items-start gap-3 animate-in slide-in-from-left-2 duration-300">
                        <span className="text-cyan-500/50 mt-0.5">{log.icon}</span>
                        <div className="space-x-2">
                            <span className="text-slate-600">[{new Date().toLocaleTimeString()}]</span>
                            <span className="text-cyan-400 font-bold uppercase tracking-tighter">RECON_SYS:</span>
                            <span className="text-slate-300">{log.text}</span>
                        </div>
                    </div>
                ))}
                <div className="flex items-center gap-2 text-cyan-500 animate-pulse">
                    <span className="w-1.5 h-3 bg-cyan-500" />
                    <span className="font-black">AWAITING_INTEL...</span>
                </div>
            </div>
            <div className="px-4 py-1.5 bg-slate-900/50 border-t border-white/5 flex items-center justify-between">
                <span className="text-[9px] text-slate-500 font-bold">STATUS: <span className="text-cyan-400">MISSION_ACTIVE</span></span>
                <span className="text-[9px] text-slate-500 font-bold">LATENCY: <span className="text-green-500">12ms</span></span>
            </div>
        </div>
    );
};

export default MissionTerminal;
