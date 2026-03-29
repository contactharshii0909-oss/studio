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
  AreaChart,
  Area,
  CartesianGrid
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { TrendingUp, Users, DollarSign, Clock, Zap, Percent, ShieldCheck, Target, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const categoryProfitability = [
  { name: 'Plumbing', profit: 1250 },
  { name: 'Electrical', profit: 980 },
  { name: 'AC Repair', profit: 2100 },
  { name: 'Cleaning', profit: 600 },
  { name: 'Appliance', profit: 1400 },
];

const trendData = [
  { month: 'Jan', revenue: 4000, margin: 800 },
  { month: 'Feb', revenue: 4500, margin: 950 },
  { month: 'Mar', revenue: 5800, margin: 1200 },
  { month: 'Apr', revenue: 6200, margin: 1400 },
  { month: 'May', revenue: 7500, margin: 1800 },
];

const COLORS = ['#7533E0', '#7F82FF', '#A076F9', '#D1C4E9'];

export function AnalyticsHub() {
  const [baseFee, setBaseFee] = useState('50');
  const [commissionRate, setCommissionRate] = useState('20');

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <MetricCard title="Total Revenue" value="$42,850" icon={DollarSign} trend="+18%" />
        <MetricCard title="Net Profit" value="$8,570" icon={Percent} trend="+22%" />
        <MetricCard title="Active Pros" value="124" icon={Users} trend="+5%" />
        <MetricCard title="Efficiency" value="94%" icon={Zap} trend="+2%" />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <GlassCard className="lg:col-span-1 lavender-premium p-8">
          <div className="flex items-center gap-3 mb-8">
             <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Target className="w-5 h-5" />
             </div>
             <h3 className="font-black text-lg">Profitability Engine</h3>
          </div>
          <div className="space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Base Service Fee ($)</Label>
                <Input value={baseFee} onChange={e => setBaseFee(e.target.value)} className="glass h-12 text-lg font-bold" />
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Commission Rate (%)</Label>
                <Input value={commissionRate} onChange={e => setCommissionRate(e.target.value)} className="glass h-12 text-lg font-bold" />
             </div>
             <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                <div className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2">Strategy Forecast</div>
                <p className="text-sm font-medium italic opacity-70">"Margin = (Fee * 0.2) + (Material * 0.1). Current setup projects $12k MRR."</p>
             </div>
             <Button className="w-full h-12 rounded-xl bg-premium-gradient font-black shadow-lg">Deploy Strategy</Button>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2 lavender-premium p-8">
          <h3 className="font-black text-lg mb-8">Margin Growth</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="month" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis fontSize={10} axisLine={false} tickLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="revenue" stroke="#7533E0" fill="#7533E0" fillOpacity={0.1} strokeWidth={3} />
                <Area type="monotone" dataKey="margin" stroke="#7F82FF" fill="#7F82FF" fillOpacity={0.2} strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="lavender-premium p-8">
        <h3 className="font-black text-lg mb-8">Category Profitability Index</h3>
        <div className="h-[250px]">
           <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryProfitability}>
                 <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                 <YAxis hide />
                 <ChartTooltip cursor={{ fill: 'transparent' }} />
                 <Bar dataKey="profit" fill="#7533E0" radius={[10, 10, 0, 0]} barSize={40}>
                    {categoryProfitability.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                 </Bar>
              </BarChart>
           </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, trend }: any) {
  return (
    <GlassCard className="lavender-premium p-6 group">
      <div className="flex justify-between items-start mb-4">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-all">
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-[10px] font-black text-green-500">{trend}</span>
      </div>
      <div className="text-2xl font-black">{value}</div>
      <div className="text-[10px] font-black uppercase tracking-widest opacity-40">{title}</div>
    </GlassCard>
  );
}
