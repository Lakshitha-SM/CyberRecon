import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Shield, Navigation, Info, Search, Map as MapIcon, Target } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import NetworkBackground from '../components/NetworkBackground';

// Fix for default marker icons in Leaflet + React
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

// Customized icon for Police Stations
const policeIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/3595/3595460.png',
    iconSize: [35, 35],
    iconAnchor: [17, 35],
    popupAnchor: [0, -35],
});

const userIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/2853/2853243.png',
    iconSize: [30, 30],
    iconAnchor: [15, 30],
});

// Helper component to center map on coordinates
const RecenterMap = ({ coords }) => {
    const map = useMap();
    useEffect(() => {
        if (coords) map.setView(coords, 13);
    }, [coords, map]);
    return null;
};

const PoliceLocator = () => {
    const [userLocation, setUserLocation] = useState(null);
    const [stations, setStations] = useState([
        { id: 1, name: "City Cyber Cell", lat: 12.9716, lng: 77.5946, phone: "080-22211111", address: "MG Road, Bangalore" },
        { id: 2, name: "Regional Cyber Police Station", lat: 12.9279, lng: 77.6271, phone: "080-25700000", address: "Koramangala, Bangalore" },
        { id: 3, name: "State Cyber Crime Branch", lat: 13.0123, lng: 77.5512, phone: "080-22943333", address: "Malleshwaram, Bangalore" }
    ]);
    const [selectedStation, setSelectedStation] = useState(null);

    const handleRoute = (station) => {
        if (!station) return;
        const url = `https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lng}`;
        window.open(url, '_blank');
    };

    useEffect(() => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition((pos) => {
                setUserLocation([pos.coords.latitude, pos.coords.longitude]);
            }, (err) => {
                console.warn("Geolocation denied, using default center.");
                setUserLocation([12.9716, 77.5946]);
            });
        }
    }, []);

    return (
        <div className="relative">
            <NetworkBackground />
            
            <div className="max-w-full space-y-8 relative z-10">
                {/* Header */}
                <div className="flex border-b border-white/5 pb-8 justify-between items-end">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <MapPin className="text-cyan-500" size={16} />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-500/50">Tactical_Geographic_Intelligence</span>
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter uppercase italic">
                            Police <span className="text-cyan-400">Locator</span>
                        </h1>
                        <p className="text-slate-500 text-xs font-mono uppercase tracking-[0.2em] mt-2">
                            Nearest Cybercrime Investigation Units // <span className="text-cyan-500/50">LE_RESPONSE_READY</span>
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* List of Stations */}
                    <div className="lg:col-span-4 space-y-4">
                        <section className="cyber-card p-6 bg-slate-900/90 border border-cyan-500/20 h-full">
                            <div className="flex items-center gap-2 mb-6 border-b border-white/5 pb-4">
                                <Search size={16} className="text-cyan-500" />
                                <h3 className="text-xs font-black uppercase tracking-widest text-slate-300">Nearby_Units</h3>
                            </div>

                            <div className="space-y-3 overflow-y-auto max-h-[500px] pr-2 custom-scrollbar">
                                {stations.map((station) => (
                                    <div 
                                        key={station.id}
                                        onClick={() => setSelectedStation(station)}
                                        className={`p-4 rounded-xl border transition-all cursor-pointer ${
                                            selectedStation?.id === station.id 
                                            ? 'bg-cyan-500/10 border-cyan-500/40' 
                                            : 'bg-slate-950/50 border-white/5 hover:border-white/20'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 mb-2">
                                            <Shield className="text-cyan-500" size={18} />
                                            <h4 className="text-xs font-black uppercase text-white tracking-widest">{station.name}</h4>
                                        </div>
                                        <p className="text-[10px] text-slate-500 mb-3">{station.address}</p>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5 text-cyan-400 font-mono text-[10px]">
                                                <Phone size={10} /> {station.phone}
                                            </div>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handleRoute(station); }}
                                                className="text-[9px] font-black uppercase tracking-widest bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-lg text-slate-300 transition-all"
                                            >
                                                Directions
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-8 p-4 bg-orange-500/5 border border-orange-500/10 rounded-xl">
                                <div className="flex items-start gap-2">
                                    <Info size={14} className="text-orange-500 mt-0.5" />
                                    <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                                        For immediate financial cybercrime response (within 2 hours), dial <span className="text-orange-500 font-bold">1930</span> directly.
                                    </p>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Map Interface */}
                    <div className="lg:col-span-8">
                        <div className="cyber-card bg-slate-900/90 border border-white/5 rounded-2xl overflow-hidden h-[650px] relative">
                            <div className="absolute top-4 left-4 z-[1000] flex gap-2">
                                <div className="bg-slate-950/80 backdrop-blur-md border border-white/10 px-4 py-2 rounded-lg flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Live_GPS_Link</span>
                                </div>
                            </div>

                            <MapContainer 
                                center={[12.9716, 77.5946]} 
                                zoom={13} 
                                style={{ height: '100%', width: '100%' }}
                                className="z-10"
                            >
                                <TileLayer
                                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                                />
                                
                                {userLocation && (
                                    <>
                                        <Marker position={userLocation} icon={userIcon}>
                                            <Popup className="cyber-popup">
                                                <div className="font-black uppercase text-[10px]">Your Situation Room</div>
                                            </Popup>
                                        </Marker>
                                        <RecenterMap coords={userLocation} />
                                    </>
                                )}

                                {stations.map(station => (
                                    <Marker 
                                        key={station.id} 
                                        position={[station.lat, station.lng]} 
                                        icon={policeIcon}
                                        eventHandlers={{
                                            click: () => setSelectedStation(station)
                                        }}
                                    >
                                        <Popup>
                                            <div className="p-2 min-w-[150px]">
                                                <h4 className="font-black text-xs uppercase mb-1">{station.name}</h4>
                                                <p className="text-[10px] text-slate-600 mb-2">{station.address}</p>
                                                <div className="flex items-center gap-1.5 text-cyan-600 font-bold text-[10px]">
                                                    <Phone size={10} /> {station.phone}
                                                </div>
                                            </div>
                                        </Popup>
                                    </Marker>
                                ))}
                            </MapContainer>

                            {/* Info Overlay */}
                            <div className="absolute bottom-6 right-6 z-[1000] w-64 animate-in fade-in duration-700">
                                <div className="bg-slate-950/90 backdrop-blur-md border border-cyan-500/20 p-4 rounded-2xl shadow-2xl">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Navigation size={14} className="text-cyan-500" />
                                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Active_Navigation</span>
                                    </div>
                                    <p className="text-xs text-slate-400 font-medium">Nearest Station Identified:</p>
                                    <p className="text-sm font-black text-white uppercase italic mt-1">{selectedStation?.name || 'Search in progress...'}</p>
                                    <button 
                                        onClick={() => handleRoute(selectedStation)}
                                        disabled={!selectedStation}
                                        className="w-full mt-4 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                                    >
                                        Route Mission
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PoliceLocator;
