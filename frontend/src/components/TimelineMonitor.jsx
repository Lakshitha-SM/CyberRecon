import React from 'react';
import { Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TimelineMonitor = ({ timeline = [] }) => {
    return (
        <div className="h-full flex flex-col overflow-hidden pt-2">
            {timeline.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-2 opacity-50">
                    <Clock size={32} />
                    <p className="text-[10px] uppercase tracking-widest font-bold">Awaiting events</p>
                </div>
            ) : (
                <div className="max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-500/20 relative">
                    <div className="absolute left-2.5 top-2 bottom-2 w-px bg-white/10" />
                    <div className="space-y-4">
                        <AnimatePresence>
                            {timeline.map((event, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="relative pl-8 pr-2 group"
                                >
                                    <div className="absolute left-1.5 top-1.5 w-2.5 h-2.5 rounded-full bg-cyan-500/20 border-2 border-slate-900 group-hover:bg-cyan-500 group-hover:shadow-[0_0_10px_#22d3ee] transition-all" />
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <span className="text-[10px] font-mono font-bold text-cyan-500">{event.time}</span>
                                    </div>
                                    <p className="text-xs text-slate-300 font-medium leading-tight">{event.message}</p>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TimelineMonitor;
