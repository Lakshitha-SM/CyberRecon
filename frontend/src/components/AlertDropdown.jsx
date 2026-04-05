import React, { useEffect, useState, useRef } from 'react';
import { ShieldAlert, AlertTriangle, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { userAPI } from '../services/api';

const getSeverityStyles = (severity) => {
    switch (severity?.toLowerCase()) {
        case 'critical':
        case 'high':
            return { color: 'text-red-400', border: 'border-red-500/20', bg: 'bg-red-500/10', icon: <ShieldAlert size={14} className="text-red-500" /> };
        case 'medium':
        case 'warning':
            return { color: 'text-orange-400', border: 'border-orange-500/20', bg: 'bg-orange-500/10', icon: <AlertTriangle size={14} className="text-orange-500" /> };
        case 'low':
            return { color: 'text-yellow-400', border: 'border-yellow-500/20', bg: 'bg-yellow-500/10', icon: <AlertCircle size={14} className="text-yellow-500" /> };
        default:
            return { color: 'text-cyan-400', border: 'border-cyan-500/20', bg: 'bg-cyan-500/10', icon: <Info size={14} className="text-cyan-500" /> };
    }
};

const AlertDropdown = ({ isOpen, onClose, unreadCount, setUnreadCount }) => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef(null);

    const fetchAlerts = async () => {
        try {
            setLoading(true);
            const { data } = await userAPI.getAlerts();
            setAlerts(data);
            setUnreadCount(data.filter(a => !a.read).length);
        } catch (error) {
            console.error('Failed to fetch alerts', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchAlerts();
        }
    }, [isOpen]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                onClose();
            }
        }
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen, onClose]);

    const markAllRead = async () => {
        try {
            await userAPI.markAlertsRead();
            setAlerts(alerts.map(a => ({ ...a, read: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Failed to mark read', error);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                ref={dropdownRef}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute top-14 right-16 w-96 bg-slate-900 border border-cyan-500/30 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] overflow-hidden z-50 flex flex-col max-h-[500px]"
            >
                <div className="p-4 border-b border-cyan-500/20 flex items-center justify-between bg-slate-950/50">
                    <div className="flex items-center gap-2">
                        <ShieldAlert size={16} className="text-cyan-400" />
                        <h3 className="text-xs font-black uppercase tracking-widest text-white">Security Alerts</h3>
                    </div>
                    {unreadCount > 0 && (
                        <button
                            onClick={markAllRead}
                            className="text-[10px] text-cyan-500 hover:text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
                        >
                            <CheckCircle2 size={12} />
                            Mark all read
                        </button>
                    )}
                </div>

                <div className="overflow-y-auto flex-1 p-2 space-y-2 scrollbar-thin scrollbar-thumb-cyan-500/20">
                    {loading ? (
                        <div className="p-8 text-center text-slate-500 text-xs uppercase font-mono tracking-widest animate-pulse">
                            Decrypting datastream...
                        </div>
                    ) : alerts.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 flex flex-col items-center gap-3">
                            <ShieldAlert size={24} className="opacity-50" />
                            <span className="text-[10px] uppercase font-bold tracking-widest">No alerts logged</span>
                        </div>
                    ) : (
                        alerts.map(alert => {
                            const styles = getSeverityStyles(alert.severity);
                            return (
                                <div
                                    key={alert._id || Math.random()}
                                    className={`relative p-3 rounded-lg border ${styles.border} ${alert.read ? 'bg-slate-950/40 opacity-70' : styles.bg} flex items-start gap-3 transition-opacity`}
                                >
                                    {!alert.read && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-cyan-500 rounded-r shadow-[0_0_8px_#22d3ee]" />}
                                    <div className="mt-0.5 shrink-0 pl-1">{styles.icon}</div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <p className={`text-[11px] font-black uppercase tracking-widest ${styles.color}`}>{alert.type || 'Alert'}</p>
                                            <span className="text-[9px] text-slate-500 font-mono">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                                        </div>
                                        <p className="text-[11px] text-slate-300 mt-1 leading-snug">{alert.message}</p>
                                        <div className="flex items-center justify-between mt-2">
                                            {alert.target && <span className="text-[9px] font-mono text-slate-500 border border-slate-700 px-1.5 rounded">{alert.target}</span>}
                                            <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded border border-current ${styles.color} shrink-0 ml-auto`}>
                                                {alert.severity}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default AlertDropdown;
