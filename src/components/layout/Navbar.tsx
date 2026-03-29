"use client"

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Shield, LayoutDashboard, History, User, Settings, LogOut, Menu } from 'lucide-react';
import { ADMIN_EMAIL } from '@/lib/constants';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useState, useEffect } from 'react';

// Mock user hook for demonstration
const useUser = () => {
  const [user, setUser] = useState<{email: string; role: 'customer' | 'expert' | 'admin'} | null>(null);
  
  useEffect(() => {
    // Simulated auth state
    const saved = localStorage.getItem('qs_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const login = (role: 'customer' | 'expert' | 'admin') => {
    const newUser = { email: role === 'admin' ? ADMIN_EMAIL : `${role}@test.com`, role };
    localStorage.setItem('qs_user', JSON.stringify(newUser));
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('qs_user');
    setUser(null);
    window.location.href = '/';
  };

  return { user, login, logout };
};

export function Navbar() {
  const pathname = usePathname();
  const { user, login, logout } = useUser();
  const isAdmin = user?.email === ADMIN_EMAIL;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between h-16 px-6 glass border-b border-white/20">
      <div className="flex items-center gap-8">
        <Link href="/" className="text-xl font-bold tracking-tight text-primary flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white shadow-lg">Q</div>
          <span>QuickServe</span>
        </Link>
        
        {user && (
          <div className="hidden md:flex items-center gap-1">
            <NavLink href="/dashboard" active={pathname === '/dashboard'}>
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </NavLink>
            <NavLink href="/history" active={pathname === '/history'}>
              <History className="w-4 h-4" />
              History
            </NavLink>
            {isAdmin && (
              <NavLink href="/admin" active={pathname.startsWith('/admin')} className="text-secondary font-semibold">
                <Shield className="w-4 h-4" />
                Admin
              </NavLink>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {!user ? (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => login('customer')}>Demo Customer</Button>
            <Button variant="secondary" onClick={() => login('expert')}>Demo Expert</Button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full w-10 h-10 border border-primary/20 bg-white/50 overflow-hidden">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 glass">
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {user.role} Account
                </div>
                <div className="px-2 py-1.5 text-sm font-medium truncate">
                  {user.email}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer flex items-center gap-2">
                    <User className="w-4 h-4" /> Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings" className="cursor-pointer flex items-center gap-2">
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive cursor-pointer flex items-center gap-2">
                  <LogOut className="w-4 h-4" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </nav>
  );
}

function NavLink({ href, children, active, className }: { href: string, children: React.ReactNode, active: boolean, className?: string }) {
  return (
    <Link 
      href={href} 
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300",
        active 
          ? "bg-primary/10 text-primary shadow-neumorphic-sm" 
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
        className
      )}
    >
      {children}
    </Link>
  );
}