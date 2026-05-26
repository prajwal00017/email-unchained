import { supabase } from '@/lib/supabase';
import { Mail, Zap, CheckCircle, XCircle, Clock } from 'lucide-react';
import AIHelper from '@/components/AIHelper';

// In Next.js App Router, we can fetch data directly in Server Components
export const revalidate = 0; // Force dynamic rendering for this dashboard

export default async function Dashboard() {
  // Fetch stats (we use anon key here since it's a demo, but in real app use admin/service role or authenticated user)
  const [{ count: templatesCount }, { count: rulesCount }, { count: sentCount }, { data: recentLogs }] = await Promise.all([
    supabase.from('templates').select('*', { count: 'exact', head: true }),
    supabase.from('rules').select('*', { count: 'exact', head: true }),
    supabase.from('email_logs').select('*', { count: 'exact', head: true }).eq('status', 'sent'),
    supabase.from('email_logs').select('*, rules(name), templates(name)').order('sent_at', { ascending: false }).limit(5),
  ]);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <StatCard title="Total Templates" value={templatesCount || 0} icon={<Mail className="text-indigo-500 w-6 h-6" />} />
        <StatCard title="Active Rules" value={rulesCount || 0} icon={<Zap className="text-amber-500 w-6 h-6" />} />
        <StatCard title="Emails Sent" value={sentCount || 0} icon={<CheckCircle className="text-emerald-500 w-6 h-6" />} />
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          {recentLogs && recentLogs.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentLogs.map((log: any) => (
                <div key={log.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-full ${log.status === 'sent' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30' : 'bg-rose-100 text-rose-600 dark:bg-rose-900/30'}`}>
                      {log.status === 'sent' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {log.templates?.name || 'Unknown Template'} <span className="text-slate-500 dark:text-slate-400 font-normal">to {log.recipient_email}</span>
                      </p>
                      <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                        <Zap className="w-3 h-3" /> Triggered by: {log.rules?.name || 'Unknown Rule'}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-slate-400 flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {new Date(log.sent_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-slate-500">
              No recent activity found.
            </div>
          )}
        </div>
      </div>

      {/* AI Assistant */}
      <AIHelper />
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string, value: number, icon: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
      <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
        <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
      </div>
    </div>
  );
}
