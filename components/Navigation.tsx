'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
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
  Users,
  Menu,
  ChevronLeft,
  ChevronRight,
  Plus
} from 'lucide-react';
import Image from 'next/image';

export function Navigation() {
  const pathname = usePathname();
  const isSession = pathname === '/session/active';
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    if (isCollapsed) {
      document.body.classList.add('sidebar-collapsed');
    } else {
      document.body.classList.remove('sidebar-collapsed');
    }
    // Cleanup incase of unmount
    return () => {
      document.body.classList.remove('sidebar-collapsed');
    };
  }, [isCollapsed]);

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
      <nav className="fixed top-0 w-full z-50 bg-surface-container-lowest shadow-sm flex justify-between items-center pl-4 pr-8 py-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)} 
            className="p-2 rounded-full hover:bg-surface-container-low transition-colors text-primary"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-xl font-bold text-primary tracking-tighter font-headline">Tirat Training</span>
          <div className="hidden md:flex items-center bg-surface-container-low px-4 py-2 rounded-xl ml-4">
            <Search className="w-4 h-4 text-outline" />      
            <input
              className="bg-transparent border-none focus:ring-0 text-sm w-64 text-on-surface-variant ml-2 outline-none"  
              placeholder="Search team members border..."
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

      <aside className={`fixed left-0 top-16 h-full ${isCollapsed ? 'w-20 items-center px-4' : 'w-64 px-6'} border-r border-outline-variant/15 bg-surface-container-lowest flex flex-col py-6 gap-2 z-40 transition-all duration-300 overflow-visible`}>
        <div className={`mb-6 flex flex-col ${isCollapsed ? 'items-center text-center' : ''}`}>
          <p className="font-headline font-bold text-primary uppercase tracking-widest text-[10px] whitespace-nowrap truncate w-full">
            {isCollapsed ? 'Mgmt' : 'Management'}
          </p>        
          {!isCollapsed && <p className="text-[10px] text-on-surface-variant font-medium whitespace-nowrap truncate">Luxe Ledger Admin</p>}
        </div>
        <nav className={`space-y-2 flex flex-col ${isCollapsed ? 'items-center' : ''}`}>
          <Link href="/" className={`flex items-center ${isCollapsed ? 'justify-center w-12 h-12 rounded-xl' : 'gap-3 px-4 py-3 rounded-md w-full'} transition-all font-medium text-sm ${pathname === '/' ? 'bg-surface text-secondary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low'}`} title={isCollapsed ? "Dashboard" : ""}>      
            <LayoutDashboard className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="whitespace-nowrap">Dashboard</span>}
          </Link>
          <Link href="/library" className={`flex items-center ${isCollapsed ? 'justify-center w-12 h-12 rounded-xl' : 'gap-3 px-4 py-3 rounded-md w-full'} transition-all font-medium text-sm ${pathname === '/library' ? 'bg-surface text-secondary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low'}`} title={isCollapsed ? "Scenarios" : ""}>
            <BookOpen className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="whitespace-nowrap">Scenarios</span>}
          </Link>
          <Link href="/staff" className={`flex items-center ${isCollapsed ? 'justify-center w-12 h-12 rounded-xl' : 'gap-3 px-4 py-3 rounded-md w-full'} transition-all font-medium text-sm ${pathname === '/staff' ? 'bg-surface text-secondary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low'}`} title={isCollapsed ? "Staff Directory" : ""}>
            <Users className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="whitespace-nowrap">Staff Directory</span>}
          </Link>
          <Link href="/report" className={`flex items-center ${isCollapsed ? 'justify-center w-12 h-12 rounded-xl' : 'gap-3 px-4 py-3 rounded-md w-full'} transition-all font-medium text-sm ${pathname === '/report' ? 'bg-surface text-secondary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low'}`} title={isCollapsed ? "Session Reports" : ""}>
            <FileText className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="whitespace-nowrap">Session Reports</span>}
          </Link>
          
          <div className="pt-4 w-full">
            <Link href="/session" className={`flex items-center ${isCollapsed ? 'justify-center w-12 h-12 rounded-full mx-auto' : 'justify-between gap-3 px-4 py-3 rounded-xl w-full'} transition-all font-medium text-sm ${pathname === '/session' ? 'bg-primary text-on-primary shadow-lg shadow-primary/20 scale-105' : 'bg-surface-container-high text-primary hover:bg-primary hover:text-white'} group relative`} title={isCollapsed ? "Create Session" : ""}>
              <div className="flex items-center gap-3">        
                {isCollapsed ? <Plus className="w-6 h-6 shrink-0 transition-transform group-hover:rotate-90" /> : <Signal className="w-5 h-5 shrink-0" />}
                {!isCollapsed && <span className="whitespace-nowrap font-bold">Create Session</span>}
              </div>
              {!isCollapsed && <Plus className="w-4 h-4 shrink-0 opacity-50 group-hover:opacity-100 transition-opacity" />}
            </Link>
          </div>
        </nav>
        <div className={`mt-auto space-y-2 pt-6 border-t border-outline-variant/15 w-full flex flex-col ${isCollapsed ? 'items-center' : ''}`}>
          <a href="#" className={`flex items-center ${isCollapsed ? 'justify-center w-12 h-12 rounded-xl' : 'gap-3 px-4 py-3 w-full rounded-md'} text-on-surface-variant hover:bg-surface-container-low transition-all font-medium text-sm`} title={isCollapsed ? "Help" : ""}>
            <HelpCircle className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="whitespace-nowrap">Help</span>}
          </a>
          <a href="#" className={`flex items-center ${isCollapsed ? 'justify-center w-12 h-12 rounded-xl' : 'gap-3 px-4 py-3 w-full rounded-md'} text-on-surface-variant hover:bg-surface-container-low transition-all font-medium text-sm`} title={isCollapsed ? "Settings" : ""}>
            <Settings className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="whitespace-nowrap">Settings</span>}
          </a>
        </div>
      </aside>
    </>
  );
}
