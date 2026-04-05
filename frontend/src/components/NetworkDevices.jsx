import React, { useEffect, useState } from 'react';
import { Network, Laptop, Cpu, Smartphone, Globe, ChevronRight, Loader2 } from 'lucide-react';
import axios from 'axios';

const NetworkDevices = ({ data }) => {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(!data);

    useEffect(() => {
        if (data) {
            const mapped = data.map(portObj => {
                const port = typeof portObj === 'object' ? portObj.port : portObj;
                const service = typeof portObj === 'object' ? portObj.service : 'Service';

                return {
                    deviceName: `${service} Node`,
                    deviceType: port === 80 || port === 443 ? 'Globe' :
                        port === 22 || port === 21 ? 'Laptop' : 'IoT',
                    ipAddress: `Port: ${port}`,
                    status: 'ONLINE'
                };
            });
            setDevices(mapped);
            setLoading(false);
        } else {
            // Local fallback simulation
            const fallback = [
                { deviceName: 'HTTP Node', deviceType: 'Globe', ipAddress: 'Port: 80', status: 'ONLINE' },
                { deviceName: 'SSH Node', deviceType: 'Laptop', ipAddress: 'Port: 22', status: 'ONLINE' }
            ];
            setDevices(fallback);
            setLoading(false);
        }
    }, [data]);

    const getDeviceIcon = (type) => {
        switch (type) {
            case 'Router': return <Network size={16} />;
            case 'Laptop': return <Laptop size={16} />;
            case 'Mobile': return <Smartphone size={16} />;
            case 'IoT': return <Cpu size={16} />;
            default: return <Globe size={16} />;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-10">
                <Loader2 className="text-cyan-500 animate-spin" size={24} />
            </div>
        );
    }

    return (
        <div className="space-y-3 py-2">
            {devices.length > 0 ? (
                devices.map((device, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-white/5 hover:border-cyan-500/30 transition-all group cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.2)]">
                        <div className="flex items-center gap-4">
                            <div className={`p-2 rounded-lg bg-slate-900 border ${device.status === 'SCANNING' ? 'border-cyan-500/40 text-cyan-400' : 'border-slate-800 text-slate-500 shadow-inner'}`}>
                                {getDeviceIcon(device.deviceType)}
                            </div>
                            <div>
                                <p className="text-[11px] font-black text-white group-hover:text-cyan-400 transition-colors uppercase leading-none tracking-tight">{device.deviceName}</p>
                                <p className="text-[9px] font-mono text-slate-500 mt-1">{device.ipAddress} <span className="text-slate-700 mx-1">•</span> {device.macAddress || 'HIDDEN'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border shadow-sm ${device.status === 'ONLINE' ? 'text-green-500 border-green-500/30 bg-green-500/5' :
                                device.status === 'SCANNING' ? 'text-cyan-400 border-cyan-500/30 bg-cyan-500/5 animate-pulse' :
                                    'text-slate-600 border-slate-700 bg-slate-900'
                                }`}>
                                {device.status}
                            </span>
                        </div>
                    </div>
                ))
            ) : (
                <div className="text-center py-6 border border-dashed border-white/5 rounded-xl">
                    <p className="text-[10px] text-slate-600 uppercase font-bold">No active nodes detected in segment</p>
                </div>
            )}
        </div>
    );
};

export default NetworkDevices;
