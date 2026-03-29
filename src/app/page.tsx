import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { ArrowRight, Star, ShieldCheck, Zap, Clock } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="relative min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center text-center overflow-hidden">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/10 rounded-full blur-[120px] -z-10 pointer-events-none" />
        
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass neumorphic text-xs font-semibold text-primary mb-8 animate-fade-in">
          <Zap className="w-3 h-3 fill-primary" />
          <span>INSTANT BOOKING NOW AVAILABLE</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-br from-primary to-secondary">
          Premium Expertise <br />On Demand
        </h1>
        
        <p className="max-w-2xl text-lg text-muted-foreground mb-10 leading-relaxed">
          Book verified plumbers, electricians, and technicians in seconds. 
          Powered by AI-diagnostics for precise, fair, and fast service.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <Button asChild size="lg" className="rounded-full h-14 px-8 text-lg shadow-lg">
            <Link href="/booking/create" className="flex items-center gap-2">
              Book Service Now <ArrowRight className="w-5 h-5" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" className="rounded-full h-14 px-8 text-lg glass">
            <Link href="/expert/register">Become an Expert</Link>
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-24 w-full">
          <StatCard icon={ShieldCheck} label="Verified Experts" value="500+" />
          <StatCard icon={Clock} label="Avg. Arrival" value="24 Mins" />
          <StatCard icon={Zap} label="Jobs Done" value="10k+" />
          <StatCard icon={Star} label="Rating" value="4.9/5" />
        </div>
      </section>

      {/* Background decoration */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-secondary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px]" />
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <div className="flex flex-col items-center p-6 glass neumorphic rounded-2xl group transition-all duration-500 hover:-translate-y-2">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
        <Icon className="w-6 h-6" />
      </div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-sm text-muted-foreground font-medium">{label}</div>
    </div>
  );
}