import React from 'react';
import { Cpu } from 'lucide-react';

const DeviceInfoCard = ({ status }) => {
    const infoFields = [
        { label: 'Device Model', value: status?.device || 'NodeMCU ESP8266' },
        { label: 'IP Address', value: status?.ip || '0.0.0.0' },
        { label: 'MAC Address', value: status?.mac || 'XX:XX:XX:XX:XX:XX' },
        { label: 'WiFi SSID', value: status?.wifi_ssid || status?.ssid || 'Not Connected' },
        { label: 'Firmware', value: 'v1.2.0-secure' },
        { label: 'Last Seen', value: status?.timestamp ? new Date(status.timestamp).toLocaleTimeString() : 'Never' },
    ];

    return (
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-5">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                <Cpu size={12} className="text-cyan-400" /> NodeMCU_Device_Info
            </h3>
            {infoFields.map(r => (
                <div key={r.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{r.label}</span>
                    <span className="text-xs font-mono text-cyan-400 truncate max-w-[140px] text-right">{r.value}</span>
                </div>
            ))}
        </div>
    );
};

export default DeviceInfoCard;
