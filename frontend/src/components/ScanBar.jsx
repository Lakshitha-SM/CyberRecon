import React, { useState } from 'react';
import { Search, Loader2, ShieldAlert, Cpu, Target, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import MissionTerminal from './MissionTerminal';

const ScanBar = ({ onScan, progressData }) => {
    const [isScanningLocal, setIsScanningLocal] = useState(false);
    const [target, setTarget] = useState('');

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isViewer = user.role === 'viewer';

    const handleScan = () => {
        if (!target || isViewer) return;
        setIsScanningLocal(true);
        if (onScan) onScan(target);
    };

    // Sync local state with parent
    React.useEffect(() => {
        if (progressData?.progress === 100 || progressData?.progress === 0) {
            setIsScanningLocal(false);
        }
        if (progressData?.progress > 0 && progressData?.progress < 100) {
            setIsScanningLocal(true);
        }
    }, [progressData]);

    return (
        <div className="w-full flex flex-col gap-6">
            <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-2 shadow-[0_0_30px_rgba(34,211,238,0.05)] flex items-center gap-2 group transition-all focus-within:ring-2 focus-within:ring-cyan-400/30 focus-within:border-cyan-400/50">
                <div className="pl-4 text-cyan-500/50 group-focus-within:text-cyan-400 transition-colors">
                    <Target size={20} />
                </div>
                <input
                    type="text"
                    disabled={isViewer || isScanningLocal}
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    placeholder={isViewer ? "INSUFFICIENT_CLEARANCE_FOR_STRIKE" : "ENTER TARGET DOMAIN, IP ADDRESS OR NETWORK RANGE..."}
                    className="flex-1 bg-transparent text-white px-3 py-4 focus:outline-none font-mono text-xs placeholder:text-slate-700 uppercase tracking-[0.2em] disabled:opacity-30"
                />
                <button
                    onClick={handleScan}
                    disabled={isScanningLocal || !target || isViewer}
                    title={isViewer ? "Security Clearance L3 (Analyst) Required" : "Initialize Mission"}
                    className="px-10 py-4 bg-cyan-500 text-slate-950 font-black rounded-xl transition-all flex items-center gap-3 uppercase tracking-tighter shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:bg-cyan-400 hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] active:scale-95 disabled:opacity-50 disabled:grayscale disabled:pointer-events-none"
                >
                    {isScanningLocal ? (
                        <>
                            <Loader2 className="animate-spin" size={18} />
                            <span>PROCESSING...</span>
                        </>
                    ) : (
                        <>
                            <Search size={18} />
                            <span>{isViewer ? 'LOCKED' : 'INITIALIZE_SCAN'}</span>
                        </>
                    )}
                </button>
            </div>

            <AnimatePresence>
                {isScanningLocal && (
                    <motion.div
                        initial={{ height: 0, opacity: 0, y: -20 }}
                        animate={{ height: 'auto', opacity: 1, y: 0 }}
                        exit={{ height: 0, opacity: 0, y: -20 }}
                        className="space-y-4"
                    >
                        <MissionTerminal isScanning={isScanningLocal} target={target} currentStage={progressData?.stage} />

                        <div className="bg-slate-900/40 border border-cyan-500/10 rounded-xl p-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3 text-cyan-400 text-[9px] font-black uppercase tracking-[0.3em]">
                                    <ShieldAlert size={14} className="animate-pulse" />
                                    <span>OSINT ENGINE: {progressData?.stage || 'Aggregating Multi-Vector Intelligence...'}</span>
                                </div>
                                <span className="text-[9px] font-mono text-cyan-500/50 uppercase">PROGRESS: {progressData?.progress || 0}%</span>
                            </div>
                            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden border border-white/5">
                                <motion.div
                                    className="h-full bg-cyan-500 shadow-[0_0_10px_#22d3ee]"
                                    animate={{ width: `${progressData?.progress || 0}%` }}
                                    transition={{ duration: 0.5 }}
                                />
                            </div>
                            <div className="mt-3 flex gap-6 text-[9px] font-black uppercase tracking-widest text-slate-600">
                                <span className="flex items-center gap-1.5"><Cpu size={12} className="text-slate-700" /> LOAD: 42%</span>
                                <span className="flex items-center gap-1.5"><Activity size={12} className="text-slate-700" /> PING: 24ms</span>
                                <span className="flex items-center gap-1.5 text-cyan-700 animate-pulse">Analyzing_Subnets...</span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ScanBar;
