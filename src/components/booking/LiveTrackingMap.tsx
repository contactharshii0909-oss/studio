"use client"

import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2, MapPin, Navigation } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/ui/glass-card';
import { toast } from '@/hooks/use-toast';

// Dynamic imports for Leaflet components to prevent SSR errors
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });
const useMap = dynamic(() => import('react-leaflet').then(mod => mod.useMap), { ssr: false });

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface LiveTrackingMapProps {
  bookingId?: string;
  className?: string;
}

/**
 * Free Reverse Geocoding using Nominatim API
 */
async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    const d = await r.json();
    // Extract a concise location string
    const address = d.address;
    const city = address.city || address.town || address.village || address.suburb || "";
    const state = address.state || "";
    return city ? `${city}, ${state}` : d.display_name || "Unknown Location";
  } catch (err) {
    console.error("Reverse geocoding failed", err);
    return "Location unavailable";
  }
}

/**
 * Internal component to handle map centering without re-mounting the container
 */
function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, map.getZoom(), { duration: 1.5 });
    }
  }, [center, map]);
  return null;
}

export default function LiveTrackingMap({ bookingId, className }: LiveTrackingMapProps) {
  const [mounted, setMounted] = useState(false);
  const [devicePos, setDevicePos] = useState<[number, number] | null>(null);
  const [locationLabel, setLocationLabel] = useState<string>('Locating...');
  
  const db = useFirestore();
  const bookingRef = useMemoFirebase(() => bookingId ? doc(db, 'bookings', bookingId) : null, [db, bookingId]);
  const { data: booking } = useDoc(bookingRef);

  useEffect(() => {
    setMounted(true);
    
    // Auto-detect device location on mount
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDevicePos([pos.coords.latitude, pos.coords.longitude]);
        },
        (err) => {
          console.warn("Geolocation access denied", err);
        }
      );
    }
  }, []);

  /**
   * Determine priority position: 
   * 1. Firestore booking coordinates (Authoritative)
   * 2. Device GPS (Live)
   * 3. Default Fallback (NYC)
   */
  const activePosition = useMemo((): [number, number] => {
    // Check for both nested userLocation and top-level lat/lng
    const firestoreLat = booking?.userLocation?.lat || booking?.lat;
    const firestoreLng = booking?.userLocation?.lng || booking?.lng;

    if (firestoreLat && firestoreLng) {
      return [firestoreLat, firestoreLng];
    }
    return devicePos || [40.7128, -74.0060];
  }, [booking, devicePos]);

  // Handle address update when position changes (memoized effect)
  useEffect(() => {
    if (activePosition) {
      reverseGeocode(activePosition[0], activePosition[1]).then(setLocationLabel);
    }
  }, [activePosition]);

  if (!mounted) {
    return (
      <div className={cn("h-64 w-full bg-muted animate-pulse rounded-2xl flex items-center justify-center", className)}>
        <Loader2 className="w-8 h-8 animate-spin text-primary/30" />
      </div>
    );
  }

  return (
    <div className={cn("relative w-full h-64 group rounded-2xl overflow-hidden shadow-lg border border-white/20 bg-white/10 backdrop-blur-md", className)}>
      {/* Map Header Overlay - Lavender Premium Style */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex justify-between items-start pointer-events-none">
        <div className="glass p-2 px-4 rounded-full flex items-center gap-2 shadow-neumorphic-sm max-w-[75%] pointer-events-auto border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl">
          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0 animate-pulse">
             <MapPin className="w-3 h-3" />
          </div>
          <div className="truncate">
             <p className="text-[8px] font-black uppercase tracking-widest opacity-50">Live Neural Trace</p>
             <p className="text-[10px] font-bold truncate leading-none">{locationLabel}</p>
          </div>
        </div>
        
        <button 
          onClick={() => {
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition((p) => {
                setDevicePos([p.coords.latitude, p.coords.longitude]);
                toast({ title: "Refreshing Neural GPS..." });
              });
            }
          }}
          className="glass p-2.5 rounded-full text-primary shadow-neumorphic-sm hover:scale-110 active:scale-95 transition-all pointer-events-auto border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl"
        >
          <Navigation className="w-4 h-4" />
        </button>
      </div>

      {/* The Map Container */}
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
          <Popup>
            <div className="text-[10px] font-bold p-1">
              {bookingId ? `Target: ${booking?.serviceCategory || 'Active Job'}` : 'Origin Point'}
            </div>
          </Popup>
        </Marker>
        <MapController center={activePosition} />
      </MapContainer>

      {/* Bottom Status Badge */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
        <div className="glass px-3 py-1.5 rounded-full flex items-center gap-2 shadow-neumorphic-sm pointer-events-auto border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl">
           <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ripple" />
           <span className="text-[8px] font-black uppercase tracking-[0.2em] text-primary">Precision Active</span>
        </div>
      </div>
    </div>
  );
}
