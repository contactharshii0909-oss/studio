
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useFirestore, useDoc, useMemoFirebase, useUser } from '@/firebase';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Loader2, Navigation, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import L from 'leaflet';

// Dynamic imports for Leaflet components to ensure client-side rendering
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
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
      map.flyTo(center, 15, { duration: 1.5 });
    }
  }, [center, map]);
  return null;
}

/**
 * LiveMapTracking Component
 * Continuously watches user GPS and syncs to Firestore.
 */
export default function LiveMapTracking() {
  const [mounted, setMounted] = useState(false);
  const { user } = useUser();
  const db = useFirestore();

  // Memoized Firestore Document Reference
  const locationRef = useMemoFirebase(() => 
    user ? doc(db, 'liveLocations', user.uid) : null
  , [db, user]);

  // Real-time Firestore subscription
  const { data: cloudLocation, isLoading } = useDoc(locationRef);

  useEffect(() => {
    setMounted(true);
    
    if (!user || typeof window === 'undefined' || !navigator.geolocation) return;

    // Start watching position
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (locationRef) {
          // Non-blocking Firestore update
          setDoc(locationRef, {
            lat: latitude,
            lng: longitude,
            updatedAt: serverTimestamp()
          }, { merge: true }).catch(err => console.error("Location sync failed", err));
        }
      },
      (err) => console.warn("Geolocation watch error", err),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [user, locationRef]);

  // Memoized center coordinates
  const activePosition = useMemo((): [number, number] => {
    if (cloudLocation?.lat && cloudLocation?.lng) {
      return [cloudLocation.lat, cloudLocation.lng];
    }
    return [0, 0]; // Temporary zero-island before detection
  }, [cloudLocation]);

  if (!mounted) {
    return (
      <div className="h-[400px] w-full bg-muted animate-pulse rounded-[2.5rem] flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary/20" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-[400px] w-full glass rounded-[2.5rem] flex items-center justify-center p-8 text-center">
        <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">Auth Required for Live Trace</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[400px] rounded-[3rem] overflow-hidden shadow-2xl border border-white/20 bg-white/5 backdrop-blur-md group">
      {/* Premium Header Overlay */}
      <div className="absolute top-6 left-6 z-[1000] animate-in fade-in slide-in-from-left-4 duration-1000">
        <div className="glass px-6 py-3 rounded-full flex items-center gap-3 border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-xl shadow-neumorphic-sm">
           <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ripple" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Live Neural Position</span>
        </div>
      </div>

      {/* Map Control Buttons */}
      <div className="absolute top-6 right-6 z-[1000] flex flex-col gap-3">
        <div className="glass w-12 h-12 rounded-2xl flex items-center justify-center text-primary shadow-neumorphic-sm border-white/20 bg-white/60 dark:bg-black/60">
          <Navigation className="w-5 h-5 animate-pulse" />
        </div>
      </div>

      {/* Leaflet Map */}
      <MapContainer 
        center={activePosition} 
        zoom={15} 
        scrollWheelZoom={false}
        className="w-full h-full z-0"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {activePosition[0] !== 0 && (
          <Marker position={activePosition}>
            <div className="p-2 text-center">
              <p className="font-black text-xs uppercase tracking-widest text-primary">Live Position</p>
            </div>
          </Marker>
        )}
        <MapController center={activePosition} />
      </MapContainer>

      {/* Loading Overlay */}
      {(isLoading || activePosition[0] === 0) && (
        <div className="absolute inset-0 z-[1001] bg-white/40 dark:bg-black/40 backdrop-blur-sm flex items-center justify-center">
           <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Establishing Connection...</p>
           </div>
        </div>
      )}

      {/* Bottom Status Badge */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000]">
        <div className="glass px-5 py-2 rounded-full flex items-center gap-2 border-white/10 bg-white/80 dark:bg-black/80 backdrop-blur-xl shadow-2xl">
           <MapPin className="w-3 h-3 text-indigo-500" />
           <span className="text-[8px] font-black uppercase tracking-[0.2em] text-indigo-500">Cloud Synced Trace</span>
        </div>
      </div>
    </div>
  );
}
