import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    ShieldAlert, Zap, Activity, X, AlertTriangle,
    Target, Radio, Layers, Shield, Cpu, Network
} from 'lucide-react';
import { MapContainer, TileLayer, GeoJSON, useMap, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'framer-motion';

// ────── Constants ──────────────────────────────────────────────────────────────
const ATTACK_TYPES = [
    'Port Scan', 'Brute Force', 'DDoS Attempt', 'Malware Communication',
    'SQL Injection', 'Phishing Campaign', 'Ransomware Beacon',
    'Zero-Day Exploit', 'Credential Stuffing', 'Suspicious Traffic',
];
const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const SEV = {
    Critical: { color: '#ff003c', glow: 'rgba(255,0,60,0.8)',   text: 'text-red-500',    badge: 'bg-red-500',    arc: '#ff003c', border: 'border-red-500/50'    },
    High:     { color: '#ff8a00', glow: 'rgba(255,138,0,0.8)',  text: 'text-orange-400', badge: 'bg-orange-500', arc: '#ff8a00', border: 'border-orange-500/50'  },
    Medium:   { color: '#d1ff00', glow: 'rgba(209,255,0,0.8)',  text: 'text-yellow-400', badge: 'bg-yellow-400', arc: '#d1ff00', border: 'border-yellow-400/50'  },
    Low:      { color: '#00f6ff', glow: 'rgba(0,246,255,0.8)',  text: 'text-cyan-400',   badge: 'bg-cyan-400',   arc: '#00f6ff', border: 'border-cyan-400/50'    },
};
const ICONS = {
    'Port Scan': '🔍', 'Brute Force': '🔨', 'DDoS Attempt': '💥',
    'Malware Communication': '🦠', 'SQL Injection': '💉',
    'Phishing Campaign': '🎣', 'Ransomware Beacon': '💀',
    'Zero-Day Exploit': '⚡', 'Credential Stuffing': '🔑', 'Suspicious Traffic': '👁',
};
const COORDS = {
    Russia: [37.617, 55.756], China: [116.407, 39.904], USA: [-100.0, 40.0],
    India: [78.963, 20.594], Germany: [10.451, 51.166], UK: [-3.436, 55.378],
    Brazil: [-51.925, -14.24], Iran: [53.688, 32.428], 'North Korea': [127.51, 40.34],
    Australia: [133.775, -25.27], Canada: [-106.35, 56.13], Israel: [34.852, 31.046],
};

// ────── Leaflet resize helper ──────────────────────────────────────────────────
const MapResizer = () => {
    const map = useMap();
    useEffect(() => {
        // Small timeout ensures the DOM is fully painted before invalidating
        const t = setTimeout(() => map.invalidateSize(), 300);
        return () => clearTimeout(t);
    }, [map]);
    return null;
};

// ────── Attack Arc SVG Layer ───────────────────────────────────────────────────
const AttackArcLayer = ({ arcs }) => {
    const map = useMap();
    const [els, setEls] = useState([]);

    const renderArcs = useCallback(() => {
        const elements = arcs.map(arc => {
            const src = map.latLngToLayerPoint([arc.sourceCoords[1], arc.sourceCoords[0]]);
            const tgt = map.latLngToLayerPoint([arc.targetCoords[1], arc.targetCoords[0]]);
            const dr = Math.sqrt((tgt.x - src.x) ** 2 + (tgt.y - src.y) ** 2) * 0.7;
            const d = `M${src.x},${src.y} A${dr},${dr} 0 0,1 ${tgt.x},${tgt.y}`;
            const cfg = SEV[arc.severity] || SEV.Low;
            return (
                <g key={arc.id}>
                    {/* Glow base */}
                    <path d={d} fill="none" stroke={cfg.arc} strokeWidth="4" strokeOpacity="0.12" />
                    {/* Animated dashes */}
                    <path d={d} fill="none" stroke={cfg.arc} strokeWidth="1.5" strokeOpacity="0.7"
                          strokeDasharray="6 4" style={{ animation: 'arcDash 3s linear infinite' }} />
                    {/* Moving bullet */}
                    <circle r="3" fill="#fff" style={{ filter: `drop-shadow(0 0 4px ${cfg.arc})` }}>
                        <animateMotion dur="2s" repeatCount="indefinite" path={d} />
                    </circle>
                    {/* Data packet 1 */}
                    <rect width="5" height="2" rx="1" fill={cfg.arc} opacity="0.9">
                        <animateMotion dur="2.8s" repeatCount="indefinite" path={d} begin="0.6s" />
                    </rect>
                    {/* Data packet 2 */}
                    <rect width="5" height="2" rx="1" fill={cfg.arc} opacity="0.9">
                        <animateMotion dur="2.8s" repeatCount="indefinite" path={d} begin="1.4s" />
                    </rect>
                </g>
            );
        });
        setEls(elements);
    }, [arcs, map]);

    useEffect(() => {
        renderArcs();
        map.on('move viewreset zoom', renderArcs);
        return () => map.off('move viewreset zoom', renderArcs);
    }, [renderArcs, map]);

    return (
        <svg className="absolute inset-0 pointer-events-none w-full h-full" style={{ zIndex: 800 }}>
            <defs>
                <filter id="glow-filter">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
            </defs>
            {els}
        </svg>
    );
};

// ────── Radar Sweep ────────────────────────────────────────────────────────────
const RadarSweep = () => (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 850 }}>
        <div style={{
            position: 'absolute', width: '200%', height: '200%',
            top: '-50%', left: '-50%',
            background: 'conic-gradient(rgba(0,246,255,0.06) 0deg, transparent 35deg)',
            animation: 'radarSpin 8s linear infinite',
        }} />
    </div>
);

// ────── Event generator ────────────────────────────────────────────────────────
const makeEvent = () => {
    const keys = Object.keys(COORDS);
    let src = keys[Math.floor(Math.random() * keys.length)];
    let tgt = keys[Math.floor(Math.random() * keys.length)];
    while (src === tgt) tgt = keys[Math.floor(Math.random() * keys.length)];
    return {
        id: `EVT-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
        sourceCountry: src, targetCountry: tgt,
        sourceCoords: COORDS[src], targetCoords: COORDS[tgt],
        attackType: ATTACK_TYPES[Math.floor(Math.random() * ATTACK_TYPES.length)],
        severity: SEVERITIES[Math.floor(Math.random() * SEVERITIES.length)],
        protocol: ['TCP/TLS', 'UDP/DTLS', 'HTTPS', 'SSH'][Math.floor(Math.random() * 4)],
        timestamp: new Date().toISOString(),
    };
};

// ────── Main Component ─────────────────────────────────────────────────────────
const GlobalThreatMap = () => {
    const [arcs, setArcs]       = useState([]);
    const [log, setLog]         = useState([]);
    const [selected, setSelected] = useState(null);
    const [geoData, setGeoData] = useState(null);
    const [toasts, setToasts]   = useState([]);
    const logRef = useRef(null);

    // Fetch GeoJSON world boundaries
    useEffect(() => {
        fetch('https://raw.githubusercontent.com/datasets/geo-boundaries-world-110m/master/countries.geojson')
            .then(r => r.json())
            .then(setGeoData)
            .catch(() => {}); // silently fail – map still works without GeoJSON
    }, []);

    // Add new attack event
    const addEvent = useCallback(evt => {
        setArcs(prev => [...prev, evt].slice(-12));
        setLog(prev => [evt, ...prev].slice(0, 40));

        if (evt.severity === 'Critical' || evt.severity === 'High') {
            const key = `toast-${evt.id}`;
            setToasts(prev => [...prev, { ...evt, key }].slice(0, 3));
            setTimeout(() => setToasts(prev => prev.filter(t => t.key !== key)), 5000);
        }
        // Auto-remove arc after animation completes
        setTimeout(() => setArcs(prev => prev.filter(a => a.id !== evt.id)), 6000);
    }, []);

    // Simulate live feed every 4s
    useEffect(() => {
        const id = setInterval(() => addEvent(makeEvent()), 4000);
        return () => clearInterval(id);
    }, [addEvent]);

    // Seed 3 initial events on mount
    useEffect(() => {
        [0, 1000, 2000].forEach(delay => {
            setTimeout(() => addEvent(makeEvent()), delay);
        });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (logRef.current) logRef.current.scrollTop = 0;
    }, [log]);

    return (
        // ── Root: escapes App.jsx `p-6` padding to fill available space ─────
        <div style={{
            display: 'flex', flexDirection: 'column',
            height: 'calc(100vh - 64px - 48px)',   /* 64px navbar, 48px = 2×24px top+bottom p-6 padding */
            margin: '-24px',                         /* negate the p-6 (24px) padding */
            background: '#020617', color: '#fff',
            position: 'relative', borderRadius: '0', overflow: 'hidden'
        }}>

            {/* ── Cyber grid bg ─────────────────────────────────────────────── */}
            <div style={{
                position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.15,
                backgroundImage: 'linear-gradient(rgba(0,246,255,0.15) 1px,transparent 1px),linear-gradient(90deg,rgba(0,246,255,0.15) 1px,transparent 1px)',
                backgroundSize: '40px 40px',
            }} />

            {/* ── Alert Toasts ──────────────────────────────────────────────── */}
            <div style={{ position: 'fixed', top: '5rem', right: '1.5rem', zIndex: 3000, display: 'flex', flexDirection: 'column', gap: '0.75rem', pointerEvents: 'none' }}>
                <AnimatePresence>
                    {toasts.map(a => (
                        <motion.div key={a.key}
                            initial={{ x: 300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 300, opacity: 0, transition: { duration: 0.3 } }}
                            style={{ pointerEvents: 'auto', width: '18rem', padding: '1rem', borderRadius: '1rem', background: 'rgba(15,23,42,0.95)', borderLeft: `4px solid ${SEV[a.severity].color}`, border: `1px solid rgba(255,255,255,0.07)`, boxShadow: `0 0 24px ${SEV[a.severity].glow}44`, display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                            <ShieldAlert size={18} style={{ color: SEV[a.severity].color, flexShrink: 0, marginTop: 2 }} />
                            <div>
                                <p style={{ fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', color: SEV[a.severity].color }}>{a.severity} BREACH DETECTED</p>
                                <p style={{ fontSize: '11px', fontWeight: 900, color: '#fff', marginTop: 4, fontStyle: 'italic', textTransform: 'uppercase' }}>{a.attackType}</p>
                                <p style={{ fontSize: '9px', fontFamily: 'monospace', color: '#64748b', marginTop: 2 }}>{a.sourceCountry} ⚡ {a.targetCountry}</p>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* ── Header ────────────────────────────────────────────────────── */}
            <div style={{ padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, position: 'relative', zIndex: 10 }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#00f6ff', marginBottom: '0.25rem' }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00f6ff', boxShadow: '0 0 8px #00f6ff', display: 'inline-block', animation: 'pulse 2s infinite' }} />
                        <span style={{ fontSize: 9, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.4em' }}>SOC · LIVE THREAT MATRIX</span>
                    </div>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '-0.02em', display: 'flex', gap: '0.5rem', margin: 0 }}>
                        <span style={{ color: '#fff' }}>Global</span>
                        <span style={{ color: '#ef4444', textShadow: '0 0 12px rgba(239,68,68,0.7)' }}>Attack</span>
                        <span style={{ color: 'rgba(255,255,255,0.6)' }}>Dashboard</span>
                    </h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {/* Severity legend */}
                    <div style={{ display: 'flex', gap: '0.75rem', background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '0.75rem', padding: '0.4rem 0.75rem' }}>
                        {SEVERITIES.map(s => (
                            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: SEV[s].color, boxShadow: `0 0 6px ${SEV[s].color}` }} />
                                <span style={{ fontSize: 8, fontWeight: 900, textTransform: 'uppercase', color: '#64748b' }}>{s}</span>
                            </div>
                        ))}
                    </div>
                    {/* Live indicator */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(0,246,255,0.08)', border: '1px solid rgba(0,246,255,0.25)', borderRadius: '0.75rem', padding: '0.4rem 0.75rem' }}>
                        <Radio size={13} style={{ color: '#00f6ff', animation: 'pulse 1.5s infinite' }} />
                        <span style={{ fontSize: 8, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#00f6ff' }}>Live</span>
                    </div>
                </div>
            </div>

            {/* ── Main content: Map + Right panel ───────────────────────────── */}
            <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: '0.75rem', padding: '0 0.75rem 0.75rem', position: 'relative', zIndex: 1 }}>

                {/* ── Map Pane (70%) ─────────────────────────────────────────── */}
                <div style={{ flex: '0 0 70%', position: 'relative', borderRadius: '1rem', overflow: 'hidden', border: '1px solid rgba(0,246,255,0.12)', background: '#020617' }}>

                    <RadarSweep />

                    {/* Leaflet MapContainer - height MUST be explicit */}
                    <MapContainer
                        center={[20, 0]}
                        zoom={2}
                        zoomControl={false}
                        scrollWheelZoom={true}
                        style={{ width: '100%', height: '100%', background: '#020617' }}
                    >
                        <MapResizer />

                        <TileLayer
                            url="https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png"
                            attribution='&copy; CartoDB'
                        />

                        {geoData && (
                            <GeoJSON
                                data={geoData}
                                style={{ fillColor: '#0d1b3e', fillOpacity: 0.5, color: '#00f6ff', weight: 0.6, opacity: 0.2 }}
                            />
                        )}

                        <AttackArcLayer arcs={arcs} />

                        {/* Attack node markers */}
                        {arcs.map(a => (
                            <React.Fragment key={`node-${a.id}`}>
                                {/* Source pulsing node */}
                                <CircleMarker
                                    center={[a.sourceCoords[1], a.sourceCoords[0]]}
                                    radius={a.severity === 'Critical' ? 7 : 5}
                                    pathOptions={{ color: SEV[a.severity].color, fillColor: SEV[a.severity].color, fillOpacity: 0.9, weight: 1.5 }}
                                />
                                {/* Outer ring for critical */}
                                {a.severity === 'Critical' && (
                                    <CircleMarker
                                        center={[a.sourceCoords[1], a.sourceCoords[0]]}
                                        radius={14}
                                        pathOptions={{ color: SEV[a.severity].color, fillOpacity: 0, weight: 0.8, dashArray: '3 3' }}
                                    />
                                )}
                                {/* Target node */}
                                <CircleMarker
                                    center={[a.targetCoords[1], a.targetCoords[0]]}
                                    radius={4}
                                    pathOptions={{ color: '#ffffff', fillColor: '#ffffff', fillOpacity: 0.4, weight: 1 }}
                                />
                            </React.Fragment>
                        ))}
                    </MapContainer>

                    {/* Bottom-left stats card */}
                    <div style={{ position: 'absolute', bottom: '1rem', left: '1rem', zIndex: 1000, width: '200px', background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(0,246,255,0.15)', borderRadius: '1rem', padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '0.75rem' }}>
                            <Layers size={13} style={{ color: '#00f6ff' }} />
                            <span style={{ fontSize: 8, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#64748b' }}>Threat Density</span>
                        </div>
                        {SEVERITIES.slice().reverse().map(s => (
                            <div key={s} style={{ marginBottom: '0.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, fontWeight: 900, textTransform: 'uppercase', marginBottom: 3 }}>
                                    <span style={{ color: SEV[s].color }}>{s}</span>
                                    <span style={{ color: '#475569', fontFamily: 'monospace' }}>{arcs.filter(a => a.severity === s).length} active</span>
                                </div>
                                <div style={{ height: 3, background: 'rgba(255,255,255,0.05)', borderRadius: 10, overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${Math.min(arcs.filter(a => a.severity === s).length * 25, 100)}%`, background: SEV[s].color, boxShadow: `0 0 8px ${SEV[s].color}`, borderRadius: 10, transition: 'width 0.5s ease' }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── Right Panel (30%) ───────────────────────────────────────── */}
                <div style={{ flex: '0 0 calc(30% - 0.75rem)', display: 'flex', flexDirection: 'column', background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1rem', overflow: 'hidden' }}>

                    {/* Panel header */}
                    <div style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Activity size={15} style={{ color: '#ef4444' }} />
                                <span style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em' }}>Live Feed</span>
                            </div>
                            <span style={{ fontSize: 8, fontFamily: 'monospace', color: '#334155', textTransform: 'uppercase' }}>VECT-01</span>
                        </div>
                        {/* Stats row */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                            {[
                                { label: 'Attacks', val: `${log.length + 4128}`, icon: Shield },
                                { label: 'Mitigated', val: '98.4%', icon: Zap },
                                { label: 'Top Origin', val: 'Russia', icon: Network },
                            ].map((s, i) => (
                                <div key={i} style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '0.6rem', padding: '0.6rem 0.5rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.04)' }}>
                                    <s.icon size={11} style={{ color: '#475569', margin: '0 auto 4px' }} />
                                    <div style={{ fontSize: 7, color: '#334155', textTransform: 'uppercase', fontWeight: 900, letterSpacing: '0.1em', marginBottom: 2 }}>{s.label}</div>
                                    <div style={{ fontSize: 12, fontWeight: 900, color: '#fff', fontStyle: 'italic' }}>{s.val}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Column headers */}
                    <div style={{ padding: '0.4rem 1rem', background: 'rgba(0,0,0,0.2)', display: 'flex', justifyContent: 'space-between', fontSize: 8, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#334155', flexShrink: 0 }}>
                        <span>Event</span>
                        <span>Sev</span>
                    </div>

                    {/* Log list */}
                    <div ref={logRef} style={{ flex: 1, overflowY: 'auto', padding: '0.5rem' }}>
                        <AnimatePresence initial={false}>
                            {log.map(l => (
                                <motion.div
                                    key={l.id}
                                    initial={{ x: -12, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    onClick={() => setSelected(l)}
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.55rem 0.6rem', borderRadius: '0.6rem', cursor: 'pointer', marginBottom: '0.25rem', border: '1px solid transparent', transition: 'all 0.2s' }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
                                >
                                    <span style={{ fontSize: 16, opacity: 0.5, flexShrink: 0 }}>{ICONS[l.attackType] || '⚠️'}</span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 1 }}>
                                            <span style={{ fontSize: 7, fontFamily: 'monospace', color: '#334155' }}>[{new Date(l.timestamp).toLocaleTimeString([], { hour12: false })}]</span>
                                            <span style={{ fontSize: 9, fontWeight: 900, color: '#fff', textTransform: 'uppercase', fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.attackType}</span>
                                        </div>
                                        <p style={{ fontSize: 8, fontFamily: 'monospace', color: '#475569', textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>
                                            {l.sourceCountry} → {l.targetCountry}
                                        </p>
                                    </div>
                                    <div style={{ fontSize: 7, fontWeight: 900, textTransform: 'uppercase', padding: '2px 6px', borderRadius: 4, border: `1px solid ${SEV[l.severity].color}44`, color: SEV[l.severity].color, flexShrink: 0 }}>
                                        {l.severity[0]}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* ── Forensic Modal ─────────────────────────────────────────────── */}
            <AnimatePresence>
                {selected && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 4000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(2,6,23,0.9)', backdropFilter: 'blur(8px)' }}
                        onClick={() => setSelected(null)}>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                            style={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1.5rem', padding: '2rem', width: '100%', maxWidth: '480px', boxShadow: `0 0 60px ${SEV[selected.severity].glow}22`, position: 'relative' }}
                        >
                            {/* Header */}
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ padding: '0.75rem', borderRadius: '0.75rem', background: `${SEV[selected.severity].color}18`, border: `1px solid ${SEV[selected.severity].color}44` }}>
                                        <Target size={24} style={{ color: SEV[selected.severity].color }} />
                                    </div>
                                    <div>
                                        <h2 style={{ fontSize: '1.4rem', fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', margin: 0, letterSpacing: '-0.02em' }}>{selected.attackType}</h2>
                                        <p style={{ fontSize: 9, fontFamily: 'monospace', color: '#475569', marginTop: 4, letterSpacing: '0.3em', textTransform: 'uppercase' }}>{selected.id}</p>
                                    </div>
                                </div>
                                <button onClick={() => setSelected(null)} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', color: '#64748b', padding: '0.5rem', borderRadius: '0.6rem', cursor: 'pointer', lineHeight: 0 }}>
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Origin / Target */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                                {[
                                    { label: 'Origin', val: selected.sourceCountry, sub: selected.sourceCoords.map(n => n.toFixed(2)).join(', ') },
                                    { label: 'Target', val: selected.targetCountry, sub: selected.targetCoords.map(n => n.toFixed(2)).join(', ') },
                                ].map((loc, i) => (
                                    <div key={i} style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '0.75rem', padding: '0.85rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <p style={{ fontSize: 8, fontWeight: 900, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: 6 }}>{loc.label}</p>
                                        <p style={{ fontSize: 16, fontWeight: 900, color: '#fff', fontStyle: 'italic', margin: 0 }}>{loc.val}</p>
                                        <p style={{ fontSize: 8, fontFamily: 'monospace', color: '#334155', marginTop: 3 }}>{loc.sub}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Details */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
                                {[
                                    { label: 'Protocol', val: selected.protocol, icon: Network },
                                    { label: 'Severity', val: selected.severity, icon: Cpu, color: SEV[selected.severity].color },
                                ].map((d, i) => (
                                    <div key={i} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '0.75rem', padding: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <d.icon size={15} style={{ color: '#475569' }} />
                                            <span style={{ fontSize: 9, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#64748b' }}>{d.label}</span>
                                        </div>
                                        <span style={{ fontSize: 10, fontWeight: 900, fontFamily: 'monospace', color: d.color || '#fff' }}>{d.val}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Risk banner */}
                            <div style={{ background: `${SEV[selected.severity].color}12`, border: `1px solid ${SEV[selected.severity].color}33`, borderRadius: '0.75rem', padding: '0.75rem 1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <AlertTriangle size={15} style={{ color: SEV[selected.severity].color, flexShrink: 0 }} />
                                <p style={{ fontSize: 10, color: '#cbd5e1', margin: 0 }}>
                                    {selected.severity === 'Critical' ? '🚨 Immediate node isolation recommended.' :
                                     selected.severity === 'High'     ? '⚠️ High-priority forensic investigation triggered.' :
                                                                        '📋 Logged for behavioural analysis.'}
                                </p>
                            </div>

                            <button
                                onClick={() => setSelected(null)}
                                style={{ width: '100%', padding: '0.85rem', background: '#00f6ff', color: '#020617', fontWeight: 900, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.3em', border: 'none', borderRadius: '0.85rem', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 0 20px rgba(0,246,255,0.3)' }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.transform = 'scale(1.02)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = '#00f6ff'; e.currentTarget.style.transform = 'scale(1)'; }}
                            >
                                Resolve &amp; Dismiss
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ── Global keyframe CSS ────────────────────────────────────────── */}
            <style>{`
                @keyframes arcDash    { to { stroke-dashoffset: -40; } }
                @keyframes radarSpin  { to { transform: rotate(360deg); } }
                @keyframes pulse      { 0%,100%{opacity:1} 50%{opacity:0.4} }
                .leaflet-container    { background: #020617 !important; }
                .leaflet-pane         { z-index: auto !important; }
            `}</style>
        </div>
    );
};

export default GlobalThreatMap;
