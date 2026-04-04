'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Search,
  LayoutDashboard,
  BookOpen,
  FileText,
  HelpCircle,
  Settings,
  ChevronDown,
  Signal,
  Users
} from 'lucide-react';
import Image from 'next/image';

export function Navigation() {
  const pathname = usePathname();
  const isSession = pathname === '/session/active';

  if (isSession) {
    return (
      <>
        <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-surface-container flex justify-between items-center px-12 py-5">
          <div className="flex items-center gap-10">
            <span className="text-xl font-extrabold text-primary tracking-tighter font-headline">Tirat Training</span>
            <div className="hidden md:flex gap-8 font-headline font-semibold text-sm tracking-tight">
              <Link href="/" className="text-on-surface-variant hover:text-primary transition-colors">Dashboard</Link>
              <Link href="/library" className="text-on-surface-variant hover:text-primary transition-colors">Library</Link>
              <Link href="/report" className="text-on-surface-variant hover:text-primary transition-colors">Analytics</Link>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <Bell className="w-5 h-5 text-on-surface-variant cursor-pointer hover:text-primary transition-colors" />
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant group-hover:border-primary transition-all relative">
                <Image src="https://picsum.photos/seed/user/100/100" alt="Profile" fill className="object-cover" />
              </div>
              <ChevronDown className="w-4 h-4 text-on-surface-variant" />
            </div>
          </div>
        </nav>
        <div className="fixed top-24 right-12 z-40">
          <div className="flex items-center gap-2 px-3 py-1 bg-primary text-secondary-container rounded-full shadow-lg shadow-primary/10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary-container opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary-container"></span>
            </span>
            <span className="font-label text-[10px] font-bold uppercase tracking-widest">Active Session</span>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <nav className="fixed top-0 w-full z-50 bg-surface-container-lowest shadow-sm flex justify-between items-center px-8 py-4">
        <div className="flex items-center gap-8">
          <span className="text-xl font-bold text-primary tracking-tighter font-headline">Tirat Training</span>
          <div className="hidden md:flex items-center bg-surface-container-low px-4 py-2 rounded-xl">
            <Search className="w-4 h-4 text-outline" />
            <input
              className="bg-transparent border-none focus:ring-0 text-sm w-64 text-on-surface-variant ml-2 outline-none"
              placeholder="Search team members or reports..."
              type="text"
            />
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Bell className="w-5 h-5 text-primary cursor-pointer active:opacity-80 transition-colors" />
              <div className="absolute top-0 right-0 w-2 h-2 bg-secondary rounded-full border border-surface-container-lowest"></div>
            </div>
            <div className="relative w-8 h-8 ml-4">
              <Image
                alt="Manager Profile"
                className="rounded-full border border-outline-variant object-cover"
                src="https://picsum.photos/seed/manager/100/100"
                fill
              />
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-surface-container-lowest rounded-full"></div>
            </div>
          </div>
        </div>
      </nav>

      <aside className="fixed left-0 top-16 h-full w-64 border-r border-outline-variant/15 bg-surface-container-lowest flex flex-col p-6 gap-2 z-40">
        <div className="mb-6">
          <p className="font-headline font-bold text-primary uppercase tracking-widest text-[10px]">Management</p>
          <p className="text-[10px] text-on-surface-variant font-medium">Luxe Ledger Admin</p>
        </div>
        <nav className="space-y-1">
          <Link href="/" className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all font-medium text-sm ${pathname === '/' ? 'bg-surface text-secondary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low'}`}>
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>
          <Link href="/library" className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all font-medium text-sm ${pathname === '/library' ? 'bg-surface text-secondary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low'}`}>
            <BookOpen className="w-5 h-5" />
            <span>Scenario Mgmt</span>
          </Link>
          <Link href="/staff" className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all font-medium text-sm ${pathname === '/staff' ? 'bg-surface text-secondary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low'}`}>
            <Users className="w-5 h-5" />
            <span>Staff Directory</span>
          </Link>
          <Link href="/report" className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all font-medium text-sm ${pathname === '/report' ? 'bg-surface text-secondary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low'}`}>
            <FileText className="w-5 h-5" />
            <span>Session Reports</span>
          </Link>
          <Link href="/session" className={`flex items-center justify-between gap-3 px-4 py-3 rounded-md transition-all font-medium text-sm ${pathname === '/session' ? 'bg-primary text-on-primary shadow-md' : 'bg-surface-container-high text-primary hover:bg-primary-container'}`}>
            <div className="flex items-center gap-3">
              <Signal className="w-5 h-5" />
              <span>Create Session</span>
            </div>
          </Link>
        </nav>
        <div className="mt-auto space-y-1 pt-6 border-t border-outline-variant/15">
          <a href="#" className="flex items-center gap-3 text-on-surface-variant px-4 py-3 hover:bg-surface-container-low transition-all font-medium text-sm rounded-md">
            <HelpCircle className="w-5 h-5" />
            <span>Help</span>
          </a>
          <a href="#" className="flex items-center gap-3 text-on-surface-variant px-4 py-3 hover:bg-surface-container-low transition-all font-medium text-sm rounded-md">
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </a>
        </div>
      </aside>
    </>
  );
}
