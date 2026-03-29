"use client"

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Shield, LayoutDashboard, History, User, Settings, LogOut } from 'lucide-react';
import { OWNER_EMAILS } from '@/lib/constants';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useUser, useAuth, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useState, useEffect } from 'react';

export function Navbar() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useUser();
  const auth = useAuth();
  const db = useFirestore();

  const userProfileRef = useMemoFirebase(() => user ? doc(db, 'users', user.uid) : null, [db, user]);
  const { data: profile } = useDoc(userProfileRef);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isOwner = user?.email && OWNER_EMAILS.includes(user.email);
  const role = profile?.role || 'customer';

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between h-16 px-6 glass lavender-premium border-b border-indigo-100/20">
      <div className="flex items-center gap-8">
        <Link href="/" className="text-xl font-bold tracking-tight text-primary flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-premium-gradient flex items-center justify-center text-white shadow-lg">Q</div>
          <span className="hidden sm:inline">QuickServe</span>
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
            {isOwner && (
              <NavLink href="/admin/dashboard" active={pathname.startsWith('/admin')} className="text-primary font-black">
                <Shield className="w-4 h-4" />
                Admin
              </NavLink>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        {!user ? (
          <div className="flex gap-2">
            <Button variant="ghost" asChild className="rounded-full">
              <Link href="/login">Login</Link>
            </Button>
            <Button variant="default" asChild className="rounded-full bg-premium-gradient text-white border-none">
              <Link href="/login">Get Started</Link>
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full w-10 h-10 border border-primary/20 bg-white/50 dark:bg-black/20 overflow-hidden">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 glass lavender-premium">
                <div className="px-2 py-1.5 text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                  {role} Account
                </div>
                <div className="px-2 py-1.5 text-sm font-bold truncate">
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
                <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer flex items-center gap-2 font-bold">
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
        "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300",
        active 
          ? "bg-primary/10 text-primary shadow-neumorphic-sm gowing-border" 
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
        className
      )}
    >
      {children}
    </Link>
  );
}