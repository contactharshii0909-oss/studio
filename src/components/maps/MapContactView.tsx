
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2, Navigation, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { OfficeInfoCard } from './OfficeInfoCard';
import L from 'leaflet';

// Dynamic imports for Leaflet components to ensure client-side rendering
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });
const useMap = dynamic(() => import('react-leaflet').then(mod => mod.useMap), { ssr: false });

import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
if (typeof window !== 'undefined') {
  const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });
  L.Marker.prototype.options.icon = DefaultIcon;
}

/**
 * Controller to handle programmatic map movements
 */
function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 14, { duration: 1.5 });
    }
  }, [center, map]);
  return null;
}

/**
 * Premium Map feature showing the Main Office with Firestore integration.
 */
export default function MapContactView() {
  const [mounted, setMounted] = useState(false);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  
  const db = useFirestore();
  const officeRef = useMemoFirebase(() => doc(db, 'appConfig', 'officeLocation'), []);
  const { data: office, isLoading } = useDoc(officeRef);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
        (err) => console.warn("GPS access denied", err)
      );
    }
  }, []);

  // Determine priority coordinates: Firestore -> User GPS -> Default (Kanpur HQ)
  const activePosition = useMemo((): [number, number] => {
    if (office?.coords?.lat && office?.coords?.lng) {
      return [office.coords.lat, office.coords.lng];
    }
    return userPos || [26.3789, 80.4565]; // Fallback to Rooma Hathipur area
  }, [office, userPos]);

  if (!mounted) {
    return (
      <div className="h-[500px] w-full bg-muted animate-pulse rounded-[2.5rem] flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary/20" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-[600px] rounded-[3rem] overflow-hidden shadow-2xl border border-white/20 bg-white/5 backdrop-blur-md group">
      {/* Map Header Overlay */}
      <div className="absolute top-6 left-6 z-[1000] animate-in fade-in slide-in-from-left-4 duration-1000">
        <div className="glass px-6 py-3 rounded-full flex items-center gap-3 border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-xl shadow-neumorphic-sm">
           <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Live HQ Connectivity</span>
        </div>
      </div>

      {/* Floating Info Card */}
      <div className="absolute bottom-6 right-6 z-[1000] hidden md:block">
        <OfficeInfoCard 
          name={office?.name || "QuickServe HQ"}
          address={office?.address || "Rooma Hathipur, Kanpur"}
          status={office?.status || "Open 24/7"}
        />
      </div>

      {/* Map Controls */}
      <div className="absolute top-6 right-6 z-[1000] flex flex-col gap-3">
        <button 
          onClick={() => {
             if (navigator.geolocation) {
               navigator.geolocation.getCurrentPosition((p) => setUserPos([p.coords.latitude, p.coords.longitude]));
             }
          }}
          className="glass w-12 h-12 rounded-2xl flex items-center justify-center text-primary hover:scale-110 active:scale-95 transition-all shadow-neumorphic-sm border-white/20 bg-white/60 dark:bg-black/60"
        >
          <Navigation className="w-5 h-5" />
        </button>
        <button 
          className="glass w-12 h-12 rounded-2xl flex items-center justify-center text-primary hover:scale-110 active:scale-95 transition-all shadow-neumorphic-sm border-white/20 bg-white/60 dark:bg-black/60"
          onClick={() => setUserPos(null)} // Reset to prioritize office coords
        >
          <ShieldCheck className="w-5 h-5" />
        </button>
      </div>

      {/* Leaflet Map */}
      <MapContainer 
        center={activePosition} 
        zoom={14} 
        scrollWheelZoom={false}
        className="w-full h-full z-0"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={activePosition}>
          <Popup className="glass-popup">
            <div className="p-2 text-center">
              <p className="font-black text-xs uppercase tracking-widest text-primary mb-1">{office?.name || "KaryON HQ"}</p>
              <p className="text-[10px] opacity-70">Rooma Hathipur, Kanpur</p>
            </div>
          </Popup>
        </Marker>
        <MapController center={activePosition} />
      </MapContainer>

      {/* Mobile Info Overlay */}
      <div className="absolute inset-x-6 bottom-6 md:hidden z-[1000]">
        <div className="glass p-4 rounded-3xl border-white/20 bg-white/80 dark:bg-black/80 backdrop-blur-xl shadow-2xl">
           <h4 className="font-black text-lg">{office?.name || "QuickServe HQ"}</h4>
           <p className="text-xs opacity-60 mt-1">{office?.address || "Rooma Hathipur, Kanpur"}</p>
        </div>
      </div>
    </div>
  );
}
