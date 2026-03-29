
"use client"

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { toast } from '@/hooks/use-toast';
import { GlassCard } from '@/components/ui/glass-card';
import { Eye, EyeOff, Lock, Mail, Loader2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  
  const auth = useAuth();
  const router = useRouter();

  const validate = () => {
    const newErrors: { email?: string; password?: string } = {};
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
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ 
        title: "Welcome back!", 
        description: "Successfully logged in to your account.",
      });
      router.push('/dashboard');
    } catch (error: any) {
      let message = "Could not sign in. Please check your credentials.";
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        message = "Invalid email or password.";
      }
      toast({ 
        title: "Login Failed", 
        description: message,
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] dark:bg-slate-950 flex flex-col">
      <Navbar />
      
      <div className="flex-1 pt-32 pb-20 px-6 flex items-center justify-center relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
        
        <GlassCard className="w-full max-w-md p-0 shadow-2xl border-none overflow-hidden animate-in fade-in zoom-in-95 duration-500 bg-white dark:bg-slate-900">
          <CardHeader className="text-center pt-10 pb-6">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-neumorphic-sm rotate-3 hover:rotate-0 transition-transform duration-300">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Welcome Back</CardTitle>
            <CardDescription className="text-slate-500 font-medium mt-2">Enter your details to access QuickServe</CardDescription>
          </CardHeader>
          
          <CardContent className="px-10 pb-12">
            <form onSubmit={handleLogin} className="space-y-6">
              {/* Email Field */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-1">
                  <Mail className="w-4 h-4 text-slate-900 dark:text-slate-400" />
                  <Label htmlFor="email" className="text-sm font-bold text-slate-900 dark:text-slate-200 uppercase tracking-widest">Email Address</Label>
                </div>
                <div className="relative">
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="name@example.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={cn(
                      "h-14 rounded-2xl glass border-slate-200 dark:border-white/10 px-6 text-lg focus:ring-primary/20 transition-all",
                      errors.email && "border-destructive focus:ring-destructive/20"
                    )}
                  />
                  {errors.email && <p className="text-[10px] font-black text-destructive uppercase tracking-widest mt-1 ml-2">{errors.email}</p>}
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-slate-900 dark:text-slate-400" />
                    <Label htmlFor="password" className="text-sm font-bold text-slate-900 dark:text-slate-200 uppercase tracking-widest">Password</Label>
                  </div>
                  <Button variant="link" className="p-0 h-auto text-[10px] font-black uppercase tracking-widest text-primary hover:no-underline opacity-70 hover:opacity-100" type="button">
                    Forgot Password?
                  </Button>
                </div>
                <div className="relative group">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={cn(
                      "h-14 rounded-2xl glass border-slate-200 dark:border-white/10 px-6 pr-14 text-lg focus:ring-primary/20 transition-all",
                      errors.password && "border-destructive focus:ring-destructive/20"
                    )}
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors p-2"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                  {errors.password && <p className="text-[10px] font-black text-destructive uppercase tracking-widest mt-1 ml-2">{errors.password}</p>}
                </div>
              </div>

              {/* Login Button */}
              <Button 
                type="submit" 
                className="w-full h-16 rounded-[1.5rem] text-lg font-black bg-premium-gradient shadow-xl hover:scale-[1.02] active:scale-95 transition-all mt-4" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Processing...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span>Sign In</span>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                )}
              </Button>
            </form>

            <div className="mt-10 text-center">
              <p className="text-sm text-slate-500 font-medium">
                Don't have an account? 
                <Button variant="link" asChild className="p-0 h-auto ml-2 font-black text-primary uppercase tracking-widest text-xs hover:no-underline">
                  <Link href="/register">Register Now</Link>
                </Button>
              </p>
            </div>
          </CardContent>
        </GlassCard>
      </div>
    </div>
  );
}
