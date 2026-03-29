
"use client"

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { toast } from '@/hooks/use-toast';
import { GlassCard } from '@/components/ui/glass-card';
import { Eye, EyeOff, Lock, Mail, User, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!fullName) newErrors.fullName = 'Full name is required';
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!privacyAccepted) {
      newErrors.privacy = 'You must accept the privacy policy';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: fullName });

      await setDoc(doc(db, 'users', user.uid), {
        id: user.uid,
        name: fullName,
        email: email,
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      toast({ 
        title: "Account Created!", 
        description: "Welcome to QuickServe. Your profile is ready.",
      });
      router.push('/dashboard');
    } catch (error: any) {
      let message = "Could not create account. Please try again.";
      if (error.code === 'auth/email-already-in-use') {
        message = "This email is already registered.";
      }
      toast({ 
        title: "Registration Failed", 
        description: message,
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-indigo-50/30 dark:bg-slate-950 flex flex-col">
      <Navbar />
      
      <div className="flex-1 pt-32 pb-20 px-6 flex items-center justify-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
        
        <GlassCard className="w-full max-w-md p-0 shadow-2xl border-none overflow-hidden animate-in fade-in zoom-in-95 duration-500 bg-white dark:bg-slate-900 rounded-[2rem]">
          <CardHeader className="text-center pt-10 pb-6">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-neumorphic-sm -rotate-3 hover:rotate-0 transition-transform duration-300">
              <ShieldCheck className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-3xl font-black text-[#0a1128] dark:text-white tracking-tight">Create Your Account</CardTitle>
            <CardDescription className="text-slate-500 font-medium mt-2">Join QuickServe for premium on-demand services</CardDescription>
          </CardHeader>
          
          <CardContent className="px-10 pb-12">
            <form onSubmit={handleRegister} className="space-y-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 mb-1">
                  <User className="w-4 h-4 text-[#0a1128] dark:text-slate-400" />
                  <Label htmlFor="fullName" className="text-xs font-bold text-[#0a1128] dark:text-slate-200 uppercase tracking-widest">Full Name</Label>
                </div>
                <Input 
                  id="fullName" 
                  placeholder="John Doe" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={cn(
                    "h-14 rounded-2xl border-slate-200 bg-slate-50/50 dark:bg-slate-800/50 dark:border-white/10 px-5 text-base focus:ring-primary/20 transition-all",
                    errors.fullName && "border-destructive focus:ring-destructive/20"
                  )}
                />
                {errors.fullName && <p className="text-[10px] font-black text-destructive uppercase tracking-widest mt-1 ml-1">{errors.fullName}</p>}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 mb-1">
                  <Mail className="w-4 h-4 text-[#0a1128] dark:text-slate-400" />
                  <Label htmlFor="email" className="text-xs font-bold text-[#0a1128] dark:text-slate-200 uppercase tracking-widest">Email Address</Label>
                </div>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="name@example.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={cn(
                    "h-14 rounded-2xl border-slate-200 bg-slate-50/50 dark:bg-slate-800/50 dark:border-white/10 px-5 text-base focus:ring-primary/20 transition-all",
                    errors.email && "border-destructive focus:ring-destructive/20"
                  )}
                />
                {errors.email && <p className="text-[10px] font-black text-destructive uppercase tracking-widest mt-1 ml-1">{errors.email}</p>}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 mb-1">
                  <Lock className="w-4 h-4 text-[#0a1128] dark:text-slate-400" />
                  <Label htmlFor="password" className="text-xs font-bold text-[#0a1128] dark:text-slate-200 uppercase tracking-widest">Password</Label>
                </div>
                <div className="relative group">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={cn(
                      "h-14 rounded-2xl border-slate-200 bg-slate-50/50 dark:bg-slate-800/50 dark:border-white/10 px-5 pr-12 text-base focus:ring-primary/20 transition-all",
                      errors.password && "border-destructive focus:ring-destructive/20"
                    )}
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors p-2"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-[10px] font-black text-destructive uppercase tracking-widest mt-1 ml-1">{errors.password}</p>}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 mb-1">
                  <Lock className="w-4 h-4 text-[#0a1128] dark:text-slate-400" />
                  <Label htmlFor="confirmPassword" className="text-xs font-bold text-[#0a1128] dark:text-slate-200 uppercase tracking-widest">Confirm Password</Label>
                </div>
                <div className="relative group">
                  <Input 
                    id="confirmPassword" 
                    type={showConfirmPassword ? "text" : "password"} 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={cn(
                      "h-14 rounded-2xl border-slate-200 bg-slate-50/50 dark:bg-slate-800/50 dark:border-white/10 px-5 pr-12 text-base focus:ring-primary/20 transition-all",
                      errors.confirmPassword && "border-destructive focus:ring-destructive/20"
                    )}
                  />
                  <button 
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors p-2"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-[10px] font-black text-destructive uppercase tracking-widest mt-1 ml-1">{errors.confirmPassword}</p>}
              </div>

              <div className="flex items-start space-x-3 pt-2">
                <Checkbox 
                  id="privacy" 
                  checked={privacyAccepted} 
                  onCheckedChange={(checked) => setPrivacyAccepted(checked as boolean)}
                  className="mt-1"
                />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="privacy" className="text-xs font-medium text-slate-500 cursor-pointer">
                    I agree to the <Link href="/privacy" className="text-primary font-bold hover:underline">Privacy Policy</Link> and neural data processing terms.
                  </Label>
                  {errors.privacy && <p className="text-[10px] font-black text-destructive uppercase tracking-widest">{errors.privacy}</p>}
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-16 rounded-[1.5rem] text-lg font-black bg-premium-gradient shadow-xl hover:scale-[1.02] active:scale-95 transition-all mt-4" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Creating Account...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span>Get Started</span>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                )}
              </Button>
            </form>

            <div className="mt-10 text-center">
              <p className="text-sm text-slate-500 font-medium">
                Already have an account? 
                <Button variant="link" asChild className="p-0 h-auto ml-2 font-black text-primary uppercase tracking-widest text-xs hover:no-underline">
                  <Link href="/login">Login Here</Link>
                </Button>
              </p>
            </div>
          </CardContent>
        </GlassCard>
      </div>
    </div>
  );
}
