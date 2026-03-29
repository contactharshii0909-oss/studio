"use client"

import { useState, useRef } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SERVICE_CATEGORIES } from '@/lib/constants';
import { useFirestore, useUser, useFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useRouter } from 'next/navigation';
import { toast } from '@/hooks/use-toast';
import { ShieldCheck, Upload, Loader2, Camera } from 'lucide-react';
import Image from 'next/image';

export default function ExpertRegisterPage() {
  const { user } = useUser();
  const { firestore, storage } = useFirebase();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [serviceType, setServiceType] = useState('');
  const [aadhar, setAadhar] = useState('');
  const [pan, setPan] = useState('');

  const [idFile, setIdFile] = useState<File | null>(null);
  const [idPreview, setIdPreview] = useState<string | null>(null);
  const idInputRef = useRef<HTMLInputElement>(null);

  const handleIdSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIdFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setIdPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!idFile) return toast({ title: "Please upload ID for verification", variant: "destructive" });
    
    setIsLoading(true);
    try {
      // 1. Upload ID
      const idRef = ref(storage, `experts/verification/${user.uid}_id`);
      const snapshot = await uploadBytes(idRef, idFile);
      const idUrl = await getDownloadURL(snapshot.ref);

      // 2. Create Profiles
      await setDoc(doc(firestore, 'users', user.uid), {
        role: 'expert',
        updatedAt: serverTimestamp()
      }, { merge: true });

      await setDoc(doc(firestore, 'experts', user.uid), {
        id: user.uid,
        serviceType,
        isAvailable: false,
        isVerified: false,
        kycStatus: 'pending',
        idUrl,
        kycData: { aadhar, pan },
        rating: 5,
        totalReviews: 0,
        avgResponseTime: 15,
        updatedAt: serverTimestamp()
      });

      toast({ title: "Registration Successful", description: "Identity uploaded. Review takes 24h." });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ title: "Registration Failed", description: error.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      <div className="pt-32 px-6 max-w-2xl mx-auto">
        <Card className="glass neumorphic border-none">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-3xl font-bold">Expert Verification</CardTitle>
            <CardDescription>Securely upload identity for trust verification</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label>Service Expertise</Label>
                <Select onValueChange={setServiceType} required>
                  <SelectTrigger className="glass">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent className="glass">
                    {SERVICE_CATEGORIES.map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                <Label>Identification Upload (Aadhar/PAN/License)</Label>
                <div 
                  onClick={() => idInputRef.current?.click()}
                  className="relative h-48 rounded-2xl border-2 border-dashed border-primary/20 bg-primary/5 flex flex-col items-center justify-center cursor-pointer group"
                >
                  {idPreview ? (
                    <Image src={idPreview} alt="ID Preview" fill className="object-cover rounded-xl" />
                  ) : (
                    <div className="text-center p-4">
                      <Upload className="w-8 h-8 text-primary/40 mx-auto mb-2" />
                      <p className="text-xs font-bold uppercase tracking-widest text-primary/60">Click to Upload</p>
                    </div>
                  )}
                  <input ref={idInputRef} type="file" accept="image/*" className="hidden" onChange={handleIdSelect} />
                </div>
              </div>

              <Button type="submit" className="w-full h-14 rounded-full text-lg font-bold bg-premium-gradient" disabled={isLoading}>
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit for Verification"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
