"use client"

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, History, PlusCircle, User, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';
import { useState, useEffect } from 'react';

export function BottomNav() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { user } = useUser();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !user) return null;

  const navItems = [
    { label: 'Home', icon: Home, href: '/' },
    { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { label: 'Booking', icon: PlusCircle, href: '/booking/create', primary: true },
    { label: 'History', icon: History, href: '/history' },
    { label: 'Profile', icon: User, href: '/profile' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden glass border-t border-white/10 rounded-t-3xl shadow-2xl safe-area-bottom">
      <div className="flex justify-around items-center h-16 px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center transition-all duration-300",
                isActive ? "text-primary" : "text-muted-foreground",
                item.primary && "relative -top-4"
              )}
            >
              {item.primary ? (
                <div className="w-14 h-14 bg-premium-gradient rounded-full flex items-center justify-center text-white shadow-xl hover:scale-110 active:scale-90 transition-transform">
                  <Icon className="w-7 h-7" />
                </div>
              ) : (
                <>
                  <Icon className={cn("w-6 h-6", isActive && "animate-pulse")} />
                  <span className="text-[10px] font-bold mt-1 uppercase tracking-tighter">{item.label}</span>
                  {isActive && <div className="w-1 h-1 bg-primary rounded-full mt-0.5" />}
                </>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}