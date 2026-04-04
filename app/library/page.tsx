import { SlidersHorizontal, Clock, BarChart2, ArrowRight, Flower2, Activity, Plus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function Library() {
  return (
    <main className="flex-1 ml-64 bg-surface min-h-screen p-12">
      <div className="max-w-7xl mx-auto">
        {/* Header & Search */}
        <header className="flex flex-col gap-8 mb-12">
          <div className="flex justify-between items-end">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-secondary font-bold mb-2 block">Curation Library</span>
              <h1 className="text-4xl font-extrabold text-primary font-headline tracking-tight">Scenario Library</h1>
            </div>
            <div className="flex gap-4">
              <Link href="/library/create">
                <button className="bg-primary text-white border border-primary/20 px-6 py-3 rounded-xl flex items-center gap-2 text-sm font-bold shadow-lg shadow-primary/20 hover:scale-95 transition-transform">
                  <Plus className="w-4 h-4" />
                  Custom Scenario
                </button>
              </Link>
              <button className="bg-surface-container text-on-surface-variant px-6 py-3 rounded-xl flex items-center gap-2 text-sm font-medium hover:bg-surface-container-high transition-colors">
                <SlidersHorizontal className="w-4 h-4" />
                Filter
              </button>
            </div>
          </div>
          {/* Category Pills */}
          <div className="flex flex-wrap gap-3">
            <button className="bg-secondary-container text-on-secondary-container px-5 py-2 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm">All Scenarios</button>
            <button className="bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high px-5 py-2 rounded-full text-xs font-bold tracking-wide uppercase transition-colors">SOP & Compliance</button>
            <button className="bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high px-5 py-2 rounded-full text-xs font-bold tracking-wide uppercase transition-colors">Soft Skills</button>
            <button className="bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high px-5 py-2 rounded-full text-xs font-bold tracking-wide uppercase transition-colors">De-escalation</button>
            <button className="bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high px-5 py-2 rounded-full text-xs font-bold tracking-wide uppercase transition-colors">Revenue Optimization</button>
            <button className="bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high px-5 py-2 rounded-full text-xs font-bold tracking-wide uppercase transition-colors">Acoustic Metrics</button>
          </div>
        </header>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-8">
          {/* Card 1: Large Featured */}
          <div className="md:col-span-6 lg:col-span-8 group bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all flex flex-col">
            <div className="h-64 relative overflow-hidden">
              <Image src="https://picsum.photos/seed/hotel/800/400" alt="Hotel Lobby" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute top-6 left-6 flex gap-2">
                <span className="bg-primary/80 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">De-escalation</span>
                <span className="bg-secondary/90 backdrop-blur-md text-on-secondary text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">Expert Mode</span>
              </div>
            </div>
            <div className="p-8 flex flex-col flex-1">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-2xl font-bold text-primary font-headline">Late Night Check-in Conflict</h3>
                <div className="text-right">
                  <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest mb-1">Last Score</p>
                  <p className="text-xl font-bold text-secondary">92%</p>
                </div>
              </div>
              <p className="text-on-surface-variant text-sm mb-8 max-w-lg leading-relaxed">Navigate a high-stakes encounter with a VVIP guest arriving after a 12-hour flight delay. Focus on empathy triggers and policy flexibility.</p>
              <div className="mt-auto flex items-center justify-between border-t border-outline-variant/15 pt-6">
                <div className="flex gap-6">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-secondary" />
                    <span className="text-xs font-medium text-on-surface-variant">12 Mins</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-secondary" />
                    <span className="text-xs font-medium text-on-surface-variant">Difficult</span>
                  </div>
                </div>
                <Link 
                  href={`/session/active?name=Mr.+Henderson&role=Front+Desk+Manager&scenario=Late+Night+Check-in+Conflict&agentId=REPLACE_WITH_ELEVENLABS_AGENT_ID`}
                  className="text-secondary font-bold text-sm flex items-center gap-2 group/btn"
                >
                  Launch Module
                  <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>

          {/* Card 2: Small Grid Item */}
          <div className="md:col-span-3 lg:col-span-4 bg-surface-container-lowest rounded-xl p-8 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all flex flex-col">
            <div className="mb-6">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-[0.15em] mb-3 block">Revenue Optimization</span>
              <h3 className="text-lg font-bold text-primary font-headline leading-tight">Upselling a Spa Package</h3>
            </div>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-lg bg-surface-container-low flex items-center justify-center">
                <Flower2 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-xs text-on-surface-variant">Completion Time</p>
                <p className="text-sm font-bold text-primary">8 Mins</p>
              </div>
            </div>
            <div className="bg-surface-container-low p-4 rounded-lg mb-8">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-on-surface-variant uppercase">Proficiency</span>
                <span className="text-[10px] font-bold text-primary">78%</span>
              </div>
              <div className="h-1 w-full bg-outline-variant/20 rounded-full overflow-hidden">
                <div className="h-full bg-secondary w-[78%]"></div>
              </div>
            </div>
            <button className="mt-auto w-full border border-outline-variant/30 text-primary font-bold py-3 rounded-lg text-sm hover:bg-surface-container-low transition-colors">Resume Practice</button>
          </div>

          {/* Card 3: Small Grid Item */}
          <div className="md:col-span-3 lg:col-span-4 bg-surface-container-lowest rounded-xl p-8 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all flex flex-col">
            <div className="mb-6">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-[0.15em] mb-3 block">Soft Skills</span>
              <h3 className="text-lg font-bold text-primary font-headline leading-tight">The Art of Concierge Greeting</h3>
            </div>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center text-xs">
                <span className="text-on-surface-variant">Difficulty</span>
                <span className="font-bold text-green-600">Beginner</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-on-surface-variant">Duration</span>
                <span className="text-primary font-bold">5 Mins</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-on-surface-variant">Last Attempt</span>
                <span className="text-primary font-bold">--</span>
              </div>
            </div>
            <button className="mt-auto w-full bg-primary text-white font-bold py-3 rounded-lg text-sm hover:opacity-90 transition-opacity">Start Learning</button>
          </div>

          {/* Card 4: Asymmetric Medium */}
          <div className="md:col-span-6 lg:col-span-8 bg-surface-container-low rounded-xl p-1 flex">
            <div className="hidden lg:block w-1/3 bg-primary rounded-l-lg relative overflow-hidden">
              <Image src="https://picsum.photos/seed/room/400/400" alt="Room" fill className="object-cover opacity-60 mix-blend-overlay" />
            </div>
            <div className="flex-1 p-8 bg-surface-container-lowest lg:rounded-r-lg">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-[0.15em] mb-3 block">SOP & Compliance</span>
              <h3 className="text-xl font-bold text-primary font-headline mb-4">Angry Guest - Room Not Ready</h3>
              <p className="text-sm text-on-surface-variant mb-8 line-clamp-2">Standard operating procedure for handling delayed check-ins while maintaining brand prestige and guest satisfaction.</p>
              <div className="flex items-center gap-12">
                <div>
                  <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest mb-1">Pass Rate</p>
                  <p className="text-lg font-bold text-primary">64%</p>
                </div>
                <div>
                  <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest mb-1">Avg Time</p>
                  <p className="text-lg font-bold text-primary">15m</p>
                </div>
                <button className="ml-auto text-secondary font-bold text-sm border-b border-secondary hover:border-b-2 transition-all">Preview SOP</button>
              </div>
            </div>
          </div>

          {/* Card 5: Acoustic Metric Special */}
          <div className="md:col-span-3 lg:col-span-4 bg-primary text-white rounded-xl p-8 shadow-lg shadow-primary/20 flex flex-col">
            <div className="bg-secondary p-2 w-fit rounded-md mb-6">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-bold font-headline mb-4">Tone & Resonance Masterclass</h3>
            <p className="text-xs text-white/70 mb-8 leading-relaxed">Practice your vocal delivery. Our AI analyzes pitch, speed, and warmth to match the Tirat brand voice standards.</p>
            <div className="mt-auto pt-6 border-t border-white/10 flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest uppercase">Acoustic Metrics</span>
              <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full border-2 border-primary bg-surface-container-high"></div>
                <div className="w-6 h-6 rounded-full border-2 border-primary bg-surface-container"></div>
                <div className="w-6 h-6 rounded-full border-2 border-primary bg-secondary flex items-center justify-center text-[8px] font-bold text-primary">+12</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
