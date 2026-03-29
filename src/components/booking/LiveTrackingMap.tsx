"use client"

import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2, MapPin, Navigation } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/ui/glass-card';
import { toast } from '@/hooks/use-toast';

// Dynamic import for Leaflet components to prevent SSR errors
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });
const useMap = dynamic(() => import('react-leaflet').then(mod => mod.useMap), { ssr: false });

// Fix for default marker icons in Leaflet
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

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
 * Free Reverse Geocoding using Nominatim
 */
async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    const d = await r.json();
    return d.display_name || "Unknown Location";
  } catch (err) {
    console.error("Reverse geocoding failed", err);
    return "Location unavailable";
  }
}

/**
 * Internal component to handle map centering
 */
function RecenterMap({ position }: { position: [number, number] }) {
  const map = (useMap as any)();
  useEffect(() => {
    if (position) {
      map.flyTo(position, map.getZoom(), { duration: 1.5 });
    }
  }, [position, map]);
  return null;
}

export default function LiveTrackingMap({ bookingId, className }: LiveTrackingMapProps) {
  const [mounted, setMounted] = useState(false);
  const [devicePos, setDevicePos] = useState<[number, number] | null>(null);
  const [address, setAddress] = useState<string>('');
  
  const db = useFirestore();
  const bookingRef = useMemoFirebase(() => bookingId ? doc(db, 'bookings', bookingId) : null, [db, bookingId]);
  const { data: booking } = useDoc(bookingRef);

  useEffect(() => {
    setMounted(true);
    
    // Auto-detect device location on mount
    if (navigator.geolocation) {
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

  // Determine priority position: Firestore > Device GPS > Default (NYC)
  const activePosition = useMemo((): [number, number] => {
    if (booking?.lat && booking?.lng) {
      return [booking.lat, booking.lng];
    }
    return devicePos || [40.7128, -74.0060];
  }, [booking, devicePos]);

  // Handle address update when position changes
  useEffect(() => {
    if (activePosition) {
      reverseGeocode(activePosition[0], activePosition[1]).then(setAddress);
    }
  }, [activePosition]);

  if (!mounted) {
    return (
      <div className={cn("h-full w-full bg-muted animate-pulse rounded-3xl flex items-center justify-center", className)}>
        <Loader2 className="w-8 h-8 animate-spin text-primary/30" />
      </div>
    );
  }

  return (
    <div className={cn("relative w-full h-full group", className)}>
      <GlassCard className="p-0 overflow-hidden h-full border-white/20 shadow-2xl bg-white/5 backdrop-blur-md rounded-[2rem]">
        {/* Map Header Overlay */}
        <div className="absolute top-4 left-4 right-4 z-[1000] flex justify-between items-start pointer-events-none">
          <div className="glass p-3 rounded-2xl flex items-center gap-3 shadow-neumorphic-sm max-w-[70%] pointer-events-auto">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
               <MapPin className="w-4 h-4" />
            </div>
            <div className="truncate">
               <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Active Pulse</p>
               <p className="text-xs font-bold truncate">{address || 'Locating...'}</p>
            </div>
          </div>
          
          <button 
            onClick={() => {
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((p) => setDevicePos([p.coords.latitude, p.coords.longitude]));
                toast({ title: "Refreshing GPS..." });
              }
            }}
            className="glass p-3 rounded-2xl text-primary shadow-neumorphic-sm hover:scale-110 active:scale-95 transition-all pointer-events-auto"
          >
            <Navigation className="w-5 h-5" />
          </button>
        </div>

        {/* The Map */}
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
          <Marker position={activePosition}>
            <Popup>
              <div className="text-xs font-bold p-1">
                {bookingId ? `Job: ${booking?.serviceCategory || 'Active Service'}` : 'Your Location'}
              </div>
            </Popup>
          </Marker>
          <RecenterMap position={activePosition} />
        </MapContainer>

        {/* Map Status Footer Overlay */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
          <div className="glass px-4 py-2 rounded-full flex items-center gap-2 shadow-neumorphic-sm pointer-events-auto">
             <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Live Neural Tracking</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
