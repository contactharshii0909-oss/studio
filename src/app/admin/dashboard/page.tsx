import { Navbar } from '@/components/layout/Navbar';
import { AnalyticsHub } from '@/components/admin/AnalyticsHub';
import { ShieldAlert } from 'lucide-react';

export default function AdminDashboardPage() {
  // In a real app, we'd check server-side cookies/tokens for the email
  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      <div className="pt-32 px-6">
        <div className="max-w-7xl mx-auto">
          <header className="flex items-center justify-between mb-12">
            <div>
              <h1 className="text-4xl font-bold mb-2">Analytics Hub</h1>
              <p className="text-muted-foreground">System-wide performance monitoring and revenue tracking.</p>
            </div>
            <div className="px-4 py-2 bg-secondary/10 text-secondary rounded-full flex items-center gap-2 text-sm font-bold border border-secondary/20">
              <ShieldAlert className="w-4 h-4" /> Owner Access Only
            </div>
          </header>
          
          <AnalyticsHub />
        </div>
      </div>
    </div>
  );
}