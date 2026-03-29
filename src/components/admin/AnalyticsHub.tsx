"use client"

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  AreaChart,
  Area
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { TrendingUp, Users, DollarSign, Clock, ShieldCheck, Activity, Target, Zap, ArrowUpRight, Percent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const categoryData = [
  { name: 'Plumbing', revenue: 4500, margin: 1200 },
  { name: 'Electrical', revenue: 3800, margin: 950 },
  { name: 'AC Repair', revenue: 5200, margin: 1800 },
  { name: 'Appliance', revenue: 2900, margin: 700 },
  { name: 'Carpentry', revenue: 1500, margin: 400 },
];

const urgencyData = [
  { name: 'Urgent', value: 400 },
  { name: 'Normal', value: 600 },
];

const profitabilityData = [
  { month: 'Jan', revenue: 4000, profit: 800 },
  { month: 'Feb', revenue: 4500, profit: 950 },
  { month: 'Mar', revenue: 5800, profit: 1400 },
  { month: 'Apr', revenue: 6200, profit: 1600 },
  { month: 'May', revenue: 7500, profit: 2200 },
];

const retentionData = [
  { day: 'W1', rate: 12 },
  { day: 'W2', rate: 15 },
  { day: 'W3', rate: 18 },
  { day: 'W4', rate: 20 },
];

const COLORS = ['#7533E0', '#7F82FF', '#A076F9', '#D1C4E9'];

export function AnalyticsHub() {
  const [commission, setCommission] = useState('15');
  const [markup, setMarkup] = useState('10');

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Success Metrics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <MetricCard title="Total Revenue" value="$28,450" icon={DollarSign} trend="+12.5%" description="Trailing 30 days" />
        <MetricCard title="Retention" value="20%" icon={TrendingUp} trend="+2.4%" description="Repeat within 30 days" />
        <MetricCard title="Avg. Acceptance" value="78%" icon={Zap} trend="+5%" description="Target: >75%" />
        <MetricCard title="Booking Time" value="2.4m" icon={Clock} trend="-15s" description="Target: <3m" />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Profitability Engine */}
        <GlassCard className="lg:col-span-1 lavender-premium neumorphic p-8">
          <div className="flex items-center gap-3 mb-8">
             <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Percent className="w-5 h-5" />
             </div>
             <div>
                <h3 className="font-black text-lg">Profit Engine</h3>
                <p className="text-[10px] uppercase font-black tracking-widest opacity-50">Admin Adjustments</p>
             </div>
          </div>
          <div className="space-y-6">
             <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest opacity-70">Platform Commission (%)</Label>
                <Input value={commission} onChange={e => setCommission(e.target.value)} className="glass h-12 text-lg font-bold" />
             </div>
             <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest opacity-70">Expert Markup (%)</Label>
                <Input value={markup} onChange={e => setMarkup(e.target.value)} className="glass h-12 text-lg font-bold" />
             </div>
             <div className="pt-4 border-t border-indigo-100/20">
                <div className="flex justify-between text-sm mb-2">
                   <span className="font-medium opacity-60">Est. Monthly Profit</span>
                   <span className="font-black text-primary">$4,250</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                   <div className="h-full bg-premium-gradient w-[65%]" />
                </div>
             </div>
             <Button className="w-full h-12 rounded-xl bg-premium-gradient font-black shadow-lg">Save Configuration</Button>
          </div>
        </GlassCard>

        {/* Profitability Growth Chart */}
        <GlassCard className="lg:col-span-2 lavender-premium neumorphic p-8">
          <CardHeader className="p-0 mb-8">
            <CardTitle className="text-xl font-black">Profitability Formula</CardTitle>
            <p className="text-xs font-medium text-muted-foreground">Revenue vs. Net Commission Margin</p>
          </CardHeader>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={profitabilityData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7533E0" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#7533E0" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="month" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis fontSize={10} tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="revenue" stroke="#7533E0" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={3} />
                <Area type="monotone" dataKey="profit" stroke="#7F82FF" fillOpacity={0} strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Category Performance */}
        <GlassCard className="lavender-premium neumorphic p-8">
          <h3 className="font-black text-lg mb-8">Category Performance</h3>
          <div className="h-[250px]">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical">
                   <XAxis type="number" hide />
                   <YAxis dataKey="name" type="category" fontSize={10} width={70} tickLine={false} axisLine={false} />
                   <ChartTooltip />
                   <Bar dataKey="revenue" fill="#7533E0" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
             </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Urgency Impact */}
        <GlassCard className="lavender-premium neumorphic p-8 flex flex-col justify-center">
           <h3 className="font-black text-lg mb-8 text-center">Urgency Impact</h3>
           <div className="h-[200px] relative">
              <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie data={urgencyData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                       {urgencyData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <ChartTooltip />
                 </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                 <span className="text-3xl font-black">1.2k</span>
                 <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Bookings</span>
              </div>
           </div>
           <div className="flex justify-center gap-6 mt-6">
              {urgencyData.map((d, i) => (
                 <div key={d.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                    <span className="text-xs font-bold">{d.name}</span>
                 </div>
              ))}
           </div>
        </GlassCard>

        {/* Retention Tracking */}
        <GlassCard className="lavender-premium neumorphic p-8">
           <div className="flex items-center justify-between mb-8">
              <h3 className="font-black text-lg">Retention</h3>
              <Badge variant="secondary" className="bg-green-500/10 text-green-600 border-none font-black text-[10px] tracking-widest">REAL-TIME</Badge>
           </div>
           <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={retentionData}>
                    <Line type="stepAfter" dataKey="rate" stroke="#7533E0" strokeWidth={4} dot={{ r: 6, fill: '#7533E0', strokeWidth: 0 }} />
                    <ChartTooltip />
                 </LineChart>
              </ResponsiveContainer>
           </div>
           <p className="text-xs font-medium text-muted-foreground mt-6 leading-relaxed">
              20% of customers rebooked within 30 days. <br />
              <span className="text-primary font-bold">ML Prediction:</span> Trend indicates 22% by end of Q4.
           </p>
        </GlassCard>
      </div>

      {/* Admin Feed */}
      <GlassCard className="lavender-premium neumorphic p-8">
        <h3 className="font-black text-lg mb-8">System Health</h3>
        <div className="grid md:grid-cols-2 gap-8">
           <div className="space-y-4">
              <HealthBar label="Dashboard Load" value="0.8s" target="<1.2s" status="Optimal" color="bg-green-500" />
              <HealthBar label="AI Response Time" value="1.5s" target="<2s" status="Optimal" color="bg-green-500" />
              <HealthBar label="API Availability" value="99.9%" target=">99.5%" status="Optimal" color="bg-green-500" />
           </div>
           <div className="p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100/30">
              <div className="flex items-center gap-2 mb-4 text-xs font-black uppercase tracking-widest text-primary">
                 <Target className="w-4 h-4" /> Strategic Forecast
              </div>
              <p className="text-sm font-medium leading-relaxed italic opacity-70">
                 "Implementation of Surge Pricing and Priority Subscriptions is scheduled for Q1. Current retention data supports a 15% increase in MRR post-launch."
              </p>
           </div>
        </div>
      </GlassCard>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, trend, description }: { title: string, value: string, icon: any, trend: string, description: string }) {
  return (
    <GlassCard className="lavender-premium neumorphic p-6 group">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex flex-col items-end">
           <span className="text-xs font-black text-green-500 flex items-center gap-1">
              {trend} <ArrowUpRight className="w-3 h-3" />
           </span>
        </div>
      </div>
      <div className="text-3xl font-black mb-1">{value}</div>
      <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{title}</div>
      <p className="text-[10px] font-medium opacity-40 mt-2">{description}</p>
    </GlassCard>
  );
}

function HealthBar({ label, value, target, status, color }: any) {
   return (
      <div className="space-y-2">
         <div className="flex justify-between items-end">
            <div>
               <span className="text-xs font-black uppercase tracking-widest opacity-50">{label}</span>
               <div className="text-lg font-black">{value}</div>
            </div>
            <div className="text-right">
               <span className="text-[10px] font-bold opacity-40">Target {target}</span>
               <div className={cn("text-[10px] font-black uppercase tracking-widest", status === 'Optimal' ? "text-green-500" : "text-yellow-500")}>{status}</div>
            </div>
         </div>
         <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
            <div className={cn("h-full", color)} style={{ width: '85%' }} />
         </div>
      </div>
   );
}
