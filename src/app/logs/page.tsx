import { supabase } from '@/lib/supabase';
import { Mail, Zap, CheckCircle, XCircle } from 'lucide-react';

export const revalidate = 0;

export default async function LogsPage() {
  const [{ data: emailLogs }, { data: eventLogs }] = await Promise.all([
    supabase.from('email_logs').select('*, rules(name), templates(name)').order('sent_at', { ascending: false }).limit(50),
    supabase.from('event_logs').select('*').order('processed_at', { ascending: false }).limit(50)
  ]);

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">System Logs</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Email Logs */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Mail className="w-5 h-5 text-indigo-500" />
            <h2 className="text-xl font-semibold">Email Send Logs</h2>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm h-[600px] overflow-y-auto">
            {emailLogs && emailLogs.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {emailLogs.map((log: any) => (
                  <div key={log.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {log.status === 'sent' ? (
                          <CheckCircle className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500" />
                        )}
                        <span className="font-medium text-sm">{log.recipient_email}</span>
                      </div>
                      <span className="text-xs text-slate-400">
                        {new Date(log.sent_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 space-y-1">
                      <p>Template: {log.templates?.name || log.template_id}</p>
                      <p>Rule: {log.rules?.name || log.rule_id}</p>
                      {log.error_message && <p className="text-rose-500 mt-1">Error: {log.error_message}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-500">No email logs found.</div>
            )}
          </div>
        </div>

        {/* Event Logs */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-semibold">Event Stream</h2>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm h-[600px] overflow-y-auto">
            {eventLogs && eventLogs.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {eventLogs.map((log: any) => (
                  <div key={log.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded">
                        {log.event_name}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(log.processed_at).toLocaleString()}
                      </span>
                    </div>
                    {log.recipient_email && (
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">User: {log.recipient_email}</p>
                    )}
                    <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded border border-slate-100 dark:border-slate-800 overflow-x-auto">
                      <pre className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                        {JSON.stringify(log.payload, null, 2)}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-500">No events received yet.</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
