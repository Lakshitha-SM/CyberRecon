import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, X } from 'lucide-react';

const AlertToastManager = ({ alerts = [] }) => {
    const [toasts, setToasts] = useState([]);
    const seenAlertKey = useRef(new Set());

    useEffect(() => {
        if (!alerts || alerts.length === 0) return;

        // Find new alerts to display
        const newAlerts = alerts.filter(a => {
            const key = `${a.timestamp}-${a.message}-${a.port}`;
            if (seenAlertKey.current.has(key)) return false;
            seenAlertKey.current.add(key);
            return true;
        });

        if (newAlerts.length > 0) {
            newAlerts.forEach(a => console.warn(`🚨 SECURITY ALERT [${(a.severity || 'INFO').toUpperCase()}]: ${a.message}`, a));
            const addedToasts = newAlerts.map(a => ({ ...a, id: `${a.timestamp}-${a.message}-${Math.random()}` }));
            setToasts(prev => [...prev, ...addedToasts].slice(-5)); // keep max 5 at once

            // Auto remove after 6s
            addedToasts.forEach(t => {
                setTimeout(() => {
                    setToasts(prev => prev.filter(p => p.id !== t.id));
                }, 6000);
            });
        }
    }, [alerts]);

    const removeToast = (id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-[320px] pointer-events-none">
            <AnimatePresence>
                {toasts.map(toast => {
                    const isHigh = toast.severity?.toLowerCase() === 'high' || toast.severity?.toLowerCase() === 'critical';
                    const color = isHigh ? 'text-red-500' : 'text-orange-500';
                    const border = isHigh ? 'border-red-500/30' : 'border-orange-500/30';
                    const shadow = isHigh ? 'shadow-[0_4px_30px_rgba(239,68,68,0.2)]' : 'shadow-[0_4px_30px_rgba(249,115,22,0.2)]';

                    return (
                        <motion.div
                            key={toast.id}
                            initial={{ opacity: 0, x: 50, scale: 0.9 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                            className={`bg-slate-900 border ${border} ${shadow} rounded-xl p-4 flex gap-3 pointer-events-auto backdrop-blur-md`}
                        >
                            <ShieldAlert className={`${color} shrink-0 mt-0.5 animate-pulse`} size={18} />
                            <div className="flex-1">
                                <h4 className={`text-[11px] font-black uppercase ${color} tracking-widest`}>{toast.type || 'Security Alert'}</h4>
                                <p className="text-xs text-slate-300 mt-1 leading-snug">{toast.message}</p>
                                {toast.port && <span className={`text-[9px] font-mono ${color} opacity-80 mt-1 block uppercase`}>PORT {toast.port}</span>}
                            </div>
                            <button onClick={() => removeToast(toast.id)} className="text-slate-500 hover:text-white shrink-0 self-start p-1 transition-colors">
                                <X size={14} />
                            </button>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
};

export default AlertToastManager;
