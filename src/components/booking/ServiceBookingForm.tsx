
"use client"

import { useState, useRef, useEffect } from 'react';
import { useFirestore, useFirebase, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { toast } from '@/hooks/use-toast';
import { 
  User, 
  Phone, 
  Calendar as CalendarIcon, 
  Camera, 
  Mic, 
  Loader2, 
  CheckCircle2, 
  Clock,
  MapPin,
  Navigation,
  StopCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import dynamic from 'next/dynamic';

const MapPicker = dynamic(() => import('./MapPicker'), { 
  ssr: false,
  loading: () => <div className="h-[250px] w-full bg-muted rounded-2xl animate-pulse" />
});

export function ServiceBookingForm() {
  const { user } = useUser();
  const { firestore, storage } = useFirebase();
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    date: '',
    time: '',
    location: '',
  });

  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: 40.7128, // Default NYC
    lng: -74.0060,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Media States
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingStatus, setRecordingStatus] = useState<'Ready to Record' | 'Recording...' | 'Processing...'>('Ready to Record');

  // Refs
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const d = await r.json();
      const address = d.display_name || "";
      setFormData(prev => ({ ...prev, location: address }));
    } catch (err) {
      console.error("Reverse geocoding failed", err);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({ title: "Geolocation not supported", variant: "destructive" });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        reverseGeocode(latitude, longitude);
        toast({ title: "Location detected" });
      },
      (err) => {
        toast({ title: "Permission denied", description: "Could not access location", variant: "destructive" });
      }
    );
  };

  const handlePositionChange = (lat: number, lng: number) => {
    setCoords({ lat, lng });
    reverseGeocode(lat, lng);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];
      
      mediaRecorder.current.ondataavailable = (e) => audioChunks.current.push(e.data);
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setRecordingStatus('Ready to Record');
      };

      mediaRecorder.current.start();
      setIsRecording(true);
      setRecordingStatus('Recording...');
    } catch (err) {
      toast({ title: "Microphone Access Required", variant: "destructive" });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      setRecordingStatus('Processing...');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return toast({ title: "Please Login", variant: "destructive" });
    if (!formData.name || !formData.phone || !formData.date || !formData.time || !formData.location) {
      return toast({ title: "Validation Error", description: "Please fill all required fields", variant: "destructive" });
    }

    setIsLoading(true);
    try {
      let imageUrl = '';
      let audioUrl = '';

      if (imageFile) {
        const imageRef = ref(storage, `bookings/images/${Date.now()}_${imageFile.name}`);
        const snapshot = await uploadBytes(imageRef, imageFile);
        imageUrl = await getDownloadURL(snapshot.ref);
      }

      if (audioBlob) {
        const audioRef = ref(storage, `bookings/audio/${Date.now()}_request.webm`);
        const snapshot = await uploadBytes(audioRef, audioBlob);
        audioUrl = await getDownloadURL(snapshot.ref);
      }

      await addDoc(collection(firestore, 'bookings'), {
        customerId: user.uid,
        name: formData.name,
        phone: formData.phone,
        date: formData.date,
        time: formData.time,
        location: formData.location,
        lat: coords.lat,
        lng: coords.lng,
        imageUrl,
        audioUrl,
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      toast({ 
        title: "Booking Confirmed!", 
        description: "Your request has been successfully submitted.",
      });

      setFormData({ name: '', phone: '', date: '', time: '', location: '' });
      setImageFile(null);
      setImagePreview(null);
      setAudioBlob(null);

    } catch (error: any) {
      toast({ 
        title: "Booking Failed", 
        description: error.message, 
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-24">
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-indigo-100/50 to-transparent -z-10 blur-3xl" />
      
      <GlassCard className="mt-8 border-none shadow-2xl bg-white/80 dark:bg-black/40 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-12 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl" />
        
        <header className="mb-12">
          <h1 className="text-4xl font-black text-[#0a1128] dark:text-white tracking-tight mb-2">Book Your Service</h1>
          <p className="text-muted-foreground font-medium">Fill out the details below for a premium neural dispatch.</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Main Info */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <Label htmlFor="name" className="text-xs font-black text-[#0a1128] dark:text-slate-200 uppercase tracking-widest flex items-center gap-1">
                Full Name <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <User className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                <Input 
                  id="name" 
                  placeholder="John Doe" 
                  value={formData.name}
                  onChange={handleInputChange}
                  className="h-14 rounded-2xl glass border-slate-100 pl-14 pr-6 text-lg focus:ring-primary/20 shadow-neumorphic-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="phone" className="text-xs font-black text-[#0a1128] dark:text-slate-200 uppercase tracking-widest flex items-center gap-1">
                Phone Number <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Phone className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                <Input 
                  id="phone" 
                  type="tel"
                  placeholder="+1 (555) 000-0000" 
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="h-14 rounded-2xl glass border-slate-100 pl-14 pr-6 text-lg focus:ring-primary/20 shadow-neumorphic-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="date" className="text-xs font-black text-[#0a1128] dark:text-slate-200 uppercase tracking-widest flex items-center gap-1">
                Preferred Date <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <CalendarIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                <Input 
                  id="date" 
                  type="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className="h-14 rounded-2xl glass border-slate-100 pl-14 pr-6 text-lg focus:ring-primary/20 shadow-neumorphic-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="time" className="text-xs font-black text-[#0a1128] dark:text-slate-200 uppercase tracking-widest flex items-center gap-1">
                Preferred Time <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Clock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                <Input 
                  id="time" 
                  type="time"
                  value={formData.time}
                  onChange={handleInputChange}
                  className="h-14 rounded-2xl glass border-slate-100 pl-14 pr-6 text-lg focus:ring-primary/20 shadow-neumorphic-sm"
                />
              </div>
            </div>
          </div>

          {/* Location Feature */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-black text-[#0a1128] dark:text-slate-200 uppercase tracking-widest flex items-center gap-1">
                Service Location <span className="text-red-500">*</span>
              </Label>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                onClick={handleUseCurrentLocation}
                className="rounded-full glass hover:bg-primary/10 text-primary font-black text-[10px] tracking-widest uppercase"
              >
                <Navigation className="w-3 h-3 mr-2" /> Use GPS
              </Button>
            </div>
            
            <div className="relative">
              <MapPin className="absolute left-6 top-7 -translate-y-1/2 w-5 h-5 text-indigo-400 z-10" />
              <Input 
                id="location"
                placeholder="Select on map or enter address"
                value={formData.location}
                onChange={handleInputChange}
                className="h-14 rounded-2xl glass border-slate-100 pl-14 pr-6 text-lg focus:ring-primary/20 shadow-neumorphic-sm mb-4"
              />
            </div>

            <MapPicker 
              lat={coords.lat} 
              lng={coords.lng} 
              onPositionChange={handlePositionChange} 
            />
          </div>

          {/* Image & Voice sections remain same but updated with Lavender Premium styles */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <Label className="text-xs font-black text-[#0a1128] dark:text-slate-200 uppercase tracking-widest">Visual Context</Label>
              <div 
                onClick={() => imageInputRef.current?.click()}
                className={cn(
                  "relative h-48 rounded-[2rem] border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-3 group overflow-hidden",
                  imagePreview ? "border-primary bg-primary/5" : "border-indigo-100 dark:border-white/10 bg-slate-50/30 hover:border-primary/50"
                )}
              >
                {imagePreview ? (
                  <Image src={imagePreview} alt="Preview" fill className="object-cover opacity-90" />
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-black/20 flex items-center justify-center text-indigo-400">
                      <Camera className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Add Photo</span>
                  </>
                )}
                <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-xs font-black text-[#0a1128] dark:text-slate-200 uppercase tracking-widest">Voice Request</Label>
              <div className="h-48 rounded-[2rem] border-2 border-dashed border-indigo-100 dark:border-white/10 bg-slate-50/30 flex flex-col items-center justify-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center transition-all",
                  isRecording ? "bg-red-500 text-white animate-pulse" : "bg-indigo-50 dark:bg-black/20 text-indigo-400"
                )}>
                  <Mic className="w-6 h-6" />
                </div>
                <Button 
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  className={cn(
                    "rounded-full h-10 px-6 font-black text-[10px] uppercase tracking-widest transition-all active:scale-95",
                    isRecording ? "bg-red-500 hover:bg-red-600 text-white" : "glass border-primary/20 text-primary"
                  )}
                >
                  {isRecording ? "Stop Recording" : recordingStatus}
                </Button>
              </div>
            </div>
          </div>

          <Button 
            disabled={isLoading}
            className="w-full h-20 rounded-[2.5rem] bg-premium-gradient hover:scale-[1.02] text-white text-xl font-black shadow-2xl transition-all active:scale-95"
          >
            {isLoading ? (
              <div className="flex items-center gap-3">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Syncing Neural Data...</span>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span>Confirm Booking</span>
                <CheckCircle2 className="w-6 h-6" />
              </div>
            )}
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}
