"use client"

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
  CartesianGrid
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { TrendingUp, Users, DollarSign, Clock, ShieldCheck, Activity } from 'lucide-react';

const categoryData = [
  { name: 'Plumbing', revenue: 4500, margin: 1200 },
  { name: 'Electrical', revenue: 3800, margin: 950 },
  { name: 'AC Repair', revenue: 5200, margin: 1800 },
  { name: 'Appliance', revenue: 2900, margin: 700 },
  { name: 'Carpentry', revenue: 1500, margin: 400 },
];

const urgencyData = [
  { name: 'Urgent', value: 400 },
  { name: 'Regular', value: 600 },
];

const profitabilityData = [
  { month: 'Jan', profit: 4000, margin: 20 },
  { month: 'Feb', profit: 4500, margin: 22 },
  { month: 'Mar', profit: 5800, margin: 25 },
  { month: 'Apr', profit: 6200, margin: 26 },
  { month: 'May', profit: 7500, margin: 30 },
];

const COLORS = ['#7533E0', '#7F82FF', '#A076F9', '#D1C4E9'];

export function AnalyticsHub() {
  return (
    <div className="space-y-8">
      <div className="grid md:grid-cols-4 gap-6">
        <MetricCard title="Total Revenue" value="$28,450" icon={DollarSign} trend="+12.5%" />
        <MetricCard title="Profitability" value="24.8%" icon={Activity} trend="+4.2%" />
        <MetricCard title="Active Experts" value="142" icon={Users} trend="+18" />
        <MetricCard title="Retention Rate" value="68%" icon={TrendingUp} trend="+5%" />
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="glass neumorphic border-none">
          <CardHeader>
            <CardTitle>Revenue vs Margin by Category</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="revenue" fill="#7533E0" radius={[4, 4, 0, 0]} name="Gross Revenue" />
                <Bar dataKey="margin" fill="#7F82FF" radius={[4, 4, 0, 0]} name="Net Margin" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass neumorphic border-none">
          <CardHeader>
            <CardTitle>Monthly Profitability Formula</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={profitabilityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="profit" stroke="#7533E0" strokeWidth={3} dot={{ fill: '#7533E0' }} name="Profit ($)" />
                <Line type="monotone" dataKey="margin" stroke="#7F82FF" strokeWidth={3} dot={{ fill: '#7F82FF' }} name="Margin (%)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
         <Card className="glass neumorphic border-none md:col-span-1">
            <CardHeader>
               <CardTitle>Job Urgency Distribution</CardTitle>
            </CardHeader>
            <CardContent className="h-[250px] flex items-center justify-center relative">
               <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                  <Pie
                     data={urgencyData}
                     cx="50%"
                     cy="50%"
                     innerRadius={60}
                     outerRadius={80}
                     paddingAngle={5}
                     dataKey="value"
                  >
                     {urgencyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                     ))}
                  </Pie>
                  <ChartTooltip />
               </PieChart>
               </ResponsiveContainer>
               <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-bold">1,000</span>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Total Bookings</span>
               </div>
            </CardContent>
         </Card>

         <Card className="glass neumorphic border-none md:col-span-2">
            <CardHeader>
               <CardTitle>Recent Expert KYC Status</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                     <div key={i} className="flex items-center justify-between p-3 glass rounded-xl">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">JD</div>
                           <div>
                              <div className="text-sm font-bold">Expert #{i+1024}</div>
                              <div className="text-[10px] text-muted-foreground">Electrical • Submitted 2h ago</div>
                           </div>
                        </div>
                        <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600 border-none h-6 px-2 text-[10px]">PENDING VERIFICATION</Badge>
                     </div>
                  ))}
               </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, trend }: { title: string, value: string, icon: any, trend: string }) {
  return (
    <Card className="glass neumorphic border-none">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Icon className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded-full">{trend}</span>
        </div>
        <div className="text-3xl font-bold mb-1">{value}</div>
        <div className="text-sm text-muted-foreground font-medium">{title}</div>
      </CardContent>
    </Card>
  );
}
