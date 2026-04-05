import React from 'react';
import { ShieldAlert, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const getSeverityStyles = (severity) => {
    switch (severity?.toLowerCase()) {
        case 'critical':
        case 'high':
            return { color: 'text-red-400', border: 'border-red-500/20', bg: 'bg-red-500/10', icon: <ShieldAlert size={14} className="text-red-500" /> };
        case 'medium':
            return { color: 'text-orange-400', border: 'border-orange-500/20', bg: 'bg-orange-500/10', icon: <AlertTriangle size={14} className="text-orange-500" /> };
        case 'low':
            return { color: 'text-yellow-400', border: 'border-yellow-500/20', bg: 'bg-yellow-500/10', icon: <AlertCircle size={14} className="text-yellow-500" /> };
        default:
            return { color: 'text-cyan-400', border: 'border-cyan-500/20', bg: 'bg-cyan-500/10', icon: <Info size={14} className="text-cyan-500" /> };
    }
};

const AlertPanel = ({ alerts = [] }) => {
    return (
        <div className="h-full flex flex-col space-y-3 pt-2">
            {alerts.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-2 opacity-50">
                    <ShieldAlert size={32} />
                    <p className="text-[10px] uppercase tracking-widest font-bold">No active alerts</p>
                </div>
            ) : (
                <div className="flex-1 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-500/20 pr-2 space-y-2">
                    <AnimatePresence>
                        {alerts.map((alert, idx) => {
                            const styles = getSeverityStyles(alert.severity);
                            return (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={`p-3 rounded-lg border ${styles.border} ${styles.bg} flex items-start gap-3`}
                                >
                                    <div className="mt-0.5 shrink-0">{styles.icon}</div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <p className={`text-xs font-black uppercase tracking-widest ${styles.color}`}>{alert.type || 'Security Alert'}</p>
                                            <span className="text-[9px] text-slate-400 font-mono">{alert.timestamp}</span>
                                        </div>
                                        <p className="text-[10px] text-slate-300 mt-1 leading-snug">{alert.message}</p>
                                        {alert.port && (
                                            <p className="text-[9px] font-mono text-slate-400 mt-1 uppercase">Target Port: {alert.port}</p>
                                        )}
                                    </div>
                                    <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded border border-current ${styles.color} shrink-0`}>
                                        {alert.severity}
                                    </span>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default AlertPanel;
