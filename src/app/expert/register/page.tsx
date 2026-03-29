
"use client"

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SERVICE_CATEGORIES } from '@/lib/constants';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { toast } from '@/hooks/use-toast';
import { ShieldCheck, Upload } from 'lucide-react';

export default function ExpertRegisterPage() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [serviceType, setServiceType] = useState('');
  const [aadhar, setAadhar] = useState('');
  const [pan, setPan] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsLoading(true);
    try {
      // Create/Update User Role
      await setDoc(doc(db, 'users', user.uid), {
        role: 'expert',
        updatedAt: serverTimestamp()
      }, { merge: true });

      // Create Expert Profile
      await setDoc(doc(db, 'experts', user.uid), {
        id: user.uid,
        serviceType,
        isAvailable: false,
        kycStatus: 'pending',
        kycData: { aadhar, pan },
        rating: 5,
        totalReviews: 0,
        updatedAt: serverTimestamp()
      });

      toast({ title: "Registration Successful", description: "Your profile is under review." });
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
            <CardTitle className="text-3xl font-bold">Become an Expert</CardTitle>
            <CardDescription>Provide your professional details and KYC documents</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label>Service Category</Label>
                <Select onValueChange={setServiceType} required>
                  <SelectTrigger className="glass">
                    <SelectValue placeholder="Select your expertise" />
                  </SelectTrigger>
                  <SelectContent className="glass">
                    {SERVICE_CATEGORIES.map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="aadhar">Aadhar Number</Label>
                  <Input id="aadhar" value={aadhar} onChange={e => setAadhar(e.target.value)} required placeholder="12-digit number" className="glass" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pan">PAN Card Number</Label>
                  <Input id="pan" value={pan} onChange={e => setPan(e.target.value)} required placeholder="ABCDE1234F" className="glass" />
                </div>
              </div>

              <div className="p-8 border-2 border-dashed border-primary/20 rounded-2xl bg-primary/5 text-center">
                <Upload className="w-10 h-10 text-primary/40 mx-auto mb-2" />
                <p className="text-sm font-medium">Upload KYC Documents (PDF/JPG)</p>
                <p className="text-xs text-muted-foreground mt-1">In this demo, manually enter the IDs above.</p>
              </div>

              <Button type="submit" className="w-full h-12 rounded-full text-lg shadow-lg" disabled={isLoading}>
                {isLoading ? "Processing..." : "Submit for Verification"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
