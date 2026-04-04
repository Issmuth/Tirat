import { Rocket, BarChart, Star, Eye, Lightbulb } from 'lucide-react';

export default function Dashboard() {
  return (
    <main className="ml-64 flex-1 p-12 bg-surface">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-12 mb-12">
        <div className="max-w-2xl">
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary font-bold mb-3 block">Welcome, Director Julian</span>
          <h1 className="font-headline text-5xl font-extrabold text-primary tracking-tight leading-tight">Team Excellence Overview</h1>
          <p className="mt-4 text-on-surface-variant text-lg leading-relaxed">Monitor real-time training progress and deployment across your department. 86% of staff have completed the monthly compliance module.</p>
        </div>
        <div className="shrink-0 pb-2">
          <button className="bg-primary text-on-primary px-8 py-5 rounded-xl font-semibold shadow-lg shadow-primary/10 flex items-center gap-3 hover:bg-primary-container transition-all active:scale-95 group">
            <Rocket className="w-5 h-5 text-secondary" />
            <span>Deploy Scenarios</span>
          </button>
        </div>
      </div>

      {/* Bento Grid Dashboard */}
      <div className="grid grid-cols-12 gap-6">
        {/* Aggregate Performance Card */}
        <div className="col-span-12 lg:col-span-8 bg-surface-container-lowest p-8 rounded-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <BarChart className="w-32 h-32 text-primary" />
          </div>
          <div className="relative z-10">
            <h2 className="font-headline text-xl font-bold text-primary mb-8">Aggregate Team Performance</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-[10px] uppercase tracking-wider text-outline">SOP</span>
                <span className="text-3xl font-headline font-extrabold text-primary">8.2</span>
                <div className="w-full h-0.5 bg-outline-variant/30 rounded-full mt-2">
                  <div className="bg-secondary h-full rounded-full" style={{ width: '82%' }}></div>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-[10px] uppercase tracking-wider text-outline">Soft Skills</span>
                <span className="text-3xl font-headline font-extrabold text-primary">9.1</span>
                <div className="w-full h-0.5 bg-outline-variant/30 rounded-full mt-2">
                  <div className="bg-secondary h-full rounded-full" style={{ width: '91%' }}></div>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-[10px] uppercase tracking-wider text-outline">De-escalation</span>
                <span className="text-3xl font-headline font-extrabold text-primary">6.4</span>
                <div className="w-full h-0.5 bg-outline-variant/30 rounded-full mt-2">
                  <div className="bg-error h-full rounded-full" style={{ width: '64%' }}></div>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-[10px] uppercase tracking-wider text-outline">Revenue</span>
                <span className="text-3xl font-headline font-extrabold text-primary">7.9</span>
                <div className="w-full h-0.5 bg-outline-variant/30 rounded-full mt-2">
                  <div className="bg-secondary h-full rounded-full" style={{ width: '79%' }}></div>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-[10px] uppercase tracking-wider text-outline">Acoustic</span>
                <span className="text-3xl font-headline font-extrabold text-primary">8.5</span>
                <div className="w-full h-0.5 bg-outline-variant/30 rounded-full mt-2">
                  <div className="bg-secondary h-full rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Team Proficiency Summary */}
        <div className="col-span-12 lg:col-span-4 bg-primary text-on-primary p-8 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-6">
              <h2 className="font-headline text-xl font-bold">Team Proficiency</h2>
              <Star className="w-8 h-8 text-secondary fill-secondary" />
            </div>
            <div className="text-6xl font-headline font-extrabold tracking-tighter">78 <span className="text-xl font-normal text-on-primary-container tracking-normal">%</span></div>
            <p className="text-xs mt-2 text-on-primary-container">Overall proficiency across 42 staff members</p>
          </div>
          <div className="mt-8 pt-8 border-t border-primary-container">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">Monthly Goal</span>
              <span className="font-bold text-secondary">85% Target</span>
            </div>
            <div className="w-full h-1 bg-primary-container rounded-full overflow-hidden">
              <div className="bg-secondary h-full" style={{ width: '78%' }}></div>
            </div>
          </div>
        </div>

        {/* Recent Session Activity Feed */}
        <div className="col-span-12 md:col-span-7 lg:col-span-9 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-headline text-xl font-bold text-primary">Recent Session Activity</h2>
            <button className="text-secondary font-semibold text-sm hover:underline">Full Activity Log</button>
          </div>
          <div className="bg-surface-container-lowest rounded-xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low border-b border-outline-variant/15">
                <tr>
                  <th className="px-6 py-4 font-label text-[10px] uppercase tracking-wider text-outline">Candidate</th>
                  <th className="px-6 py-4 font-label text-[10px] uppercase tracking-wider text-outline">Scenario</th>
                  <th className="px-6 py-4 font-label text-[10px] uppercase tracking-wider text-outline text-center">Score</th>
                  <th className="px-6 py-4 font-label text-[10px] uppercase tracking-wider text-outline">Time</th>
                  <th className="px-6 py-4 font-label text-[10px] uppercase tracking-wider text-outline text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                <tr className="hover:bg-surface-container-low transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-surface-container-high"></div>
                      <span className="font-medium text-sm text-primary">Marcus Vane</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-on-surface-variant">The Discerning Critic</td>
                  <td className="px-6 py-4 text-center"><span className="px-2 py-1 bg-green-50 text-green-700 rounded-md font-bold text-xs">9.2</span></td>
                  <td className="px-6 py-4 text-xs text-outline font-medium uppercase tracking-tighter">14 mins ago</td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-primary hover:text-secondary transition-colors"><Eye className="w-5 h-5" /></button>
                  </td>
                </tr>
                <tr className="hover:bg-surface-container-low transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-surface-container-high"></div>
                      <span className="font-medium text-sm text-primary">Sarah Chen</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-on-surface-variant">Concierge Check-in</td>
                  <td className="px-6 py-4 text-center"><span className="px-2 py-1 bg-green-50 text-green-700 rounded-md font-bold text-xs">8.8</span></td>
                  <td className="px-6 py-4 text-xs text-outline font-medium uppercase tracking-tighter">1 hour ago</td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-primary hover:text-secondary transition-colors"><Eye className="w-5 h-5" /></button>
                  </td>
                </tr>
                <tr className="hover:bg-surface-container-low transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-surface-container-high"></div>
                      <span className="font-medium text-sm text-primary">Leo Martinez</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-on-surface-variant">The Mixology Pitch</td>
                  <td className="px-6 py-4 text-center"><span className="px-2 py-1 bg-red-50 text-red-700 rounded-md font-bold text-xs">5.4</span></td>
                  <td className="px-6 py-4 text-xs text-outline font-medium uppercase tracking-tighter">3 hours ago</td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-primary hover:text-secondary transition-colors"><Eye className="w-5 h-5" /></button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Staff Insights Sidebar Widget */}
        <div className="col-span-12 md:col-span-5 lg:col-span-3">
          <div className="bg-surface-container-low p-8 rounded-xl h-full space-y-8">
            <div>
              <h2 className="font-headline text-lg font-bold text-primary mb-6">Staff Overview</h2>
              <div className="space-y-6">
                <div className="bg-surface-container-lowest p-4 rounded-lg">
                  <p className="font-label text-[10px] uppercase tracking-wider text-green-700 font-bold mb-2">Top Performer</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-container-high"></div>
                    <div>
                      <p className="text-sm font-bold text-primary">Marcus Vane</p>
                      <p className="text-xs text-on-surface-variant">9.2 Avg Score</p>
                    </div>
                  </div>
                </div>
                <div className="bg-surface-container-lowest p-4 rounded-lg border-l-2 border-error">
                  <p className="font-label text-[10px] uppercase tracking-wider text-error font-bold mb-2">Area for Attention</p>
                  <p className="text-sm font-bold text-primary">De-escalation Module</p>
                  <p className="text-xs text-on-surface-variant mt-1">Team average is 32% below benchmark this week.</p>
                </div>
              </div>
            </div>
            <div className="bg-primary text-on-primary p-6 rounded-lg shadow-inner">
              <div className="flex items-center gap-3 mb-3">
                <Lightbulb className="w-5 h-5 text-secondary" />
                <span className="font-headline font-bold text-sm">Managerial Tip</span>
              </div>
              <p className="text-xs text-on-primary-container leading-relaxed italic">&quot;Leo Martinez is struggling with upsell objections. Recommend assigning him the &apos;Premium Spirit Pitch&apos; micro-course.&quot;</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
