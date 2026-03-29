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
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { analyzeBookingRequest } from '@/ai/flows/ai-booking-analysis';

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
    description: '',
  });

  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: 40.7128, 
    lng: -74.0060,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handlePositionChange = (lat: number, lng: number) => {
    setCoords({ lat, lng });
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return toast({ title: "Please Login", variant: "destructive" });
    if (!formData.description) return toast({ title: "Please describe the problem", variant: "destructive" });

    setIsLoading(true);
    try {
      // 1. AI Analysis
      const aiResults = await analyzeBookingRequest({ jobDescription: formData.description });

      // 2. Uploads
      let imageUrl = '';
      if (imageFile) {
        const imageRef = ref(storage, `bookings/images/${Date.now()}_${imageFile.name}`);
        const snapshot = await uploadBytes(imageRef, imageFile);
        imageUrl = await getDownloadURL(snapshot.ref);
      }

      // 3. Save
      await addDoc(collection(firestore, 'bookings'), {
        customerId: user.uid,
        name: formData.name || user.displayName || 'Customer',
        phone: formData.phone,
        date: formData.date,
        time: formData.time,
        location: formData.location,
        description: formData.description,
        lat: coords.lat,
        lng: coords.lng,
        imageUrl,
        aiAnalysis: aiResults,
        serviceCategory: aiResults.predictedCategory,
        urgency: aiResults.urgencyLevel,
        status: 'pending',
        otp: Math.floor(1000 + Math.random() * 9000).toString(),
        createdAt: serverTimestamp(),
      });

      toast({ 
        title: "Booking Confirmed!", 
        description: `Neural AI detected: ${aiResults.predictedCategory}. Dispatching now.`,
      });

      setFormData({ name: '', phone: '', date: '', time: '', location: '', description: '' });
      setImageFile(null);
      setImagePreview(null);

    } catch (error: any) {
      toast({ title: "Booking Failed", description: error.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-24">
      <GlassCard className="mt-8 border-none shadow-2xl bg-white/80 dark:bg-black/40 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-12">
        <header className="mb-12">
          <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-[0.2em] mb-4">
            <Sparkles className="w-4 h-4" /> AI Assisted Matching
          </div>
          <h1 className="text-4xl font-black text-[#0a1128] dark:text-white tracking-tight">New Request</h1>
        </header>

        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="space-y-3">
             <Label htmlFor="description" className="text-xs font-black uppercase tracking-widest opacity-60">Describe the problem</Label>
             <textarea 
                id="description" 
                value={formData.description}
                onChange={handleInputChange}
                className="w-full min-h-[120px] rounded-2xl glass p-6 text-lg focus:ring-primary/20 outline-none transition-all"
                placeholder="Ex: Kitchen sink is leaking and pooling on the floor..."
             />
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <Label htmlFor="date" className="text-xs font-black uppercase tracking-widest opacity-60">Preferred Date</Label>
              <Input id="date" type="date" value={formData.date} onChange={handleInputChange} className="h-14 rounded-2xl glass" />
            </div>
            <div className="space-y-3">
              <Label htmlFor="time" className="text-xs font-black uppercase tracking-widest opacity-60">Preferred Time</Label>
              <Input id="time" type="time" value={formData.time} onChange={handleInputChange} className="h-14 rounded-2xl glass" />
            </div>
          </div>

          <div className="space-y-6">
            <Label className="text-xs font-black uppercase tracking-widest opacity-60">Location</Label>
            <MapPicker lat={coords.lat} lng={coords.lng} onPositionChange={handlePositionChange} />
          </div>

          <div className="space-y-4">
              <Label className="text-xs font-black uppercase tracking-widest opacity-60">Add Photos</Label>
              <div onClick={() => imageInputRef.current?.click()} className="relative h-40 rounded-2xl border-2 border-dashed border-primary/20 bg-primary/5 flex flex-col items-center justify-center cursor-pointer overflow-hidden">
                {imagePreview ? (
                  <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                ) : (
                  <Camera className="w-8 h-8 text-primary/40" />
                )}
                <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
              </div>
          </div>

          <Button disabled={isLoading} className="w-full h-20 rounded-[2.5rem] bg-premium-gradient text-xl font-black shadow-2xl transition-all">
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Confirm & Analyze Request"}
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}
