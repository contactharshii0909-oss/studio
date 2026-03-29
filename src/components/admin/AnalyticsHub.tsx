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
  Line
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { TrendingUp, Users, DollarSign, Clock } from 'lucide-react';

const categoryData = [
  { name: 'Plumbing', revenue: 4500 },
  { name: 'Electrical', revenue: 3800 },
  { name: 'AC Repair', revenue: 5200 },
  { name: 'Appliance', revenue: 2900 },
  { name: 'Carpentry', revenue: 1500 },
];

const urgencyData = [
  { name: 'Urgent', value: 400 },
  { name: 'Regular', value: 600 },
];

const COLORS = ['#7533E0', '#7F82FF', '#A076F9', '#D1C4E9'];

export function AnalyticsHub() {
  return (
    <div className="space-y-8">
      <div className="grid md:grid-cols-4 gap-6">
        <MetricCard title="Total Revenue" value="$18,450" icon={DollarSign} trend="+12.5%" />
        <MetricCard title="Active Jobs" value="48" icon={Clock} trend="+4" />
        <MetricCard title="New Customers" value="124" icon={Users} trend="+18%" />
        <MetricCard title="Retention Rate" value="22%" icon={TrendingUp} trend="+2%" />
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="glass neumorphic border-none">
          <CardHeader>
            <CardTitle>Category Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="revenue" fill="#7533E0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass neumorphic border-none">
          <CardHeader>
            <CardTitle>Urgency Impact</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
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
              <span className="text-xs text-muted-foreground uppercase font-bold">Bookings</span>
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