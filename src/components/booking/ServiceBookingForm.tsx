"use client"

import { useState, useRef } from 'react';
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
  AlertCircle,
  StopCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export function ServiceBookingForm() {
  const { user } = useUser();
  const { firestore, storage } = useFirebase();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    date: '',
  });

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
    if (!formData.name || !formData.phone || !formData.date) {
      return toast({ title: "Validation Error", description: "Please fill all required fields", variant: "destructive" });
    }

    setIsLoading(true);
    try {
      let imageUrl = '';
      let audioUrl = '';

      // Upload Image if exists
      if (imageFile) {
        const imageRef = ref(storage, `bookings/images/${Date.now()}_${imageFile.name}`);
        const snapshot = await uploadBytes(imageRef, imageFile);
        imageUrl = await getDownloadURL(snapshot.ref);
      }

      // Upload Audio if exists
      if (audioBlob) {
        const audioRef = ref(storage, `bookings/audio/${Date.now()}_request.webm`);
        const snapshot = await uploadBytes(audioRef, audioBlob);
        audioUrl = await getDownloadURL(snapshot.ref);
      }

      // Save to Firestore
      await addDoc(collection(firestore, 'bookings'), {
        customerId: user.uid,
        name: formData.name,
        phone: formData.phone,
        date: formData.date,
        imageUrl,
        audioUrl,
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      toast({ 
        title: "Booking Confirmed!", 
        description: "Your request has been successfully submitted.",
      });

      // Reset Form
      setFormData({ name: '', phone: '', date: '' });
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

  return (
    <div className="w-full max-w-2xl mx-auto px-4 pb-20">
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-indigo-100/50 to-transparent -z-10 blur-3xl" />
      
      <GlassCard className="mt-8 border-none shadow-[0_20px_50px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-12 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 blur-2xl" />
        
        <header className="mb-12">
          <h1 className="text-4xl font-black text-[#0a1128] tracking-tight mb-2">Book Your Service</h1>
          <p className="text-muted-foreground font-medium">Fill out the details below to request a premium expert.</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Main Info */}
          <div className="grid gap-8">
            <div className="space-y-3">
              <Label htmlFor="name" className="text-sm font-bold text-[#0a1128] uppercase tracking-widest flex items-center gap-1">
                Full Name <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <User className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                <Input 
                  id="name" 
                  placeholder="John Doe" 
                  value={formData.name}
                  onChange={handleInputChange}
                  className="h-14 rounded-full bg-slate-50/50 border-slate-100 pl-14 pr-6 text-lg focus:ring-indigo-500/20 shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="phone" className="text-sm font-bold text-[#0a1128] uppercase tracking-widest flex items-center gap-1">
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
                  className="h-14 rounded-full bg-slate-50/50 border-slate-100 pl-14 pr-6 text-lg focus:ring-indigo-500/20 shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="date" className="text-sm font-bold text-[#0a1128] uppercase tracking-widest flex items-center gap-1">
                Preferred Date <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <CalendarIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                <Input 
                  id="date" 
                  type="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className="h-14 rounded-full bg-slate-50/50 border-slate-100 pl-14 pr-6 text-lg focus:ring-indigo-500/20 shadow-inner"
                />
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-4">
            <Label className="text-sm font-bold text-[#0a1128] uppercase tracking-widest">Visual Context (Optional)</Label>
            <div 
              onClick={() => imageInputRef.current?.click()}
              className={cn(
                "relative h-48 rounded-[2rem] border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-3 group overflow-hidden",
                imagePreview ? "border-indigo-500 bg-indigo-50/10" : "border-indigo-200 bg-slate-50/30 hover:border-indigo-400 hover:bg-indigo-50/30"
              )}
            >
              {imagePreview ? (
                <>
                  <Image src={imagePreview} alt="Preview" fill className="object-cover opacity-90" />
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="w-10 h-10 text-white" />
                  </div>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-indigo-100/50 flex items-center justify-center text-indigo-500 group-hover:scale-110 transition-transform">
                    <Camera className="w-8 h-8" />
                  </div>
                  <span className="text-sm font-bold text-indigo-400">Click to Upload Image</span>
                </>
              )}
              <input 
                ref={imageInputRef}
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleImageSelect}
              />
            </div>
          </div>

          {/* Voice Recording */}
          <div className="space-y-4">
            <Label className="text-sm font-bold text-[#0a1128] uppercase tracking-widest">Voice Memo (Optional)</Label>
            <div className="p-8 rounded-[2rem] border-2 border-dashed border-indigo-200 bg-slate-50/30 flex flex-col items-center gap-6">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-14 h-14 rounded-full flex items-center justify-center transition-all",
                  isRecording ? "bg-red-500 text-white animate-pulse" : "bg-indigo-100/50 text-indigo-500"
                )}>
                  <Mic className="w-7 h-7" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-black text-[#0a1128]">{recordingStatus}</span>
                  {audioBlob && !isRecording && (
                    <span className="text-[10px] font-black uppercase tracking-widest text-green-500 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Memo Saved
                    </span>
                  )}
                </div>
              </div>

              <Button 
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={cn(
                  "rounded-full h-12 px-8 font-black text-sm uppercase tracking-widest shadow-lg transition-all active:scale-95",
                  isRecording ? "bg-red-500 hover:bg-red-600 text-white" : "bg-indigo-500 hover:bg-indigo-600 text-white"
                )}
              >
                {isRecording ? (
                  <><StopCircle className="w-4 h-4 mr-2" /> Stop Recording</>
                ) : (
                  <><Mic className="w-4 h-4 mr-2" /> Start Recording</>
                )}
              </Button>
            </div>
          </div>

          {/* Submit */}
          <Button 
            disabled={isLoading}
            className="w-full h-20 rounded-[2rem] bg-[#0a1128] hover:bg-[#1a2a4d] text-white text-xl font-black shadow-2xl transition-all hover:scale-[1.02] active:scale-95 group"
          >
            {isLoading ? (
              <div className="flex items-center gap-3">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Processing Neural Booking...</span>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span>Confirm Booking</span>
                <CheckCircle2 className="w-6 h-6 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
              </div>
            )}
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}
