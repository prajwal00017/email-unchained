import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { Plus, Edit2, Zap, Settings2 } from 'lucide-react';
import DeleteButton from '@/components/DeleteButton';

export const revalidate = 0;

export default async function RulesPage() {
  const { data: rules } = await supabase
    .from('rules')
    .select('*, templates(name)')
    .order('created_at', { ascending: false });

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Rules & Triggers</h1>
        <Link 
          href="/rules/new" 
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium"
        >
          <Plus className="w-4 h-4" /> New Rule
        </Link>
      </div>

      <div className="space-y-4">
        {rules?.map((rule) => (
          <div key={rule.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm flex items-center justify-between p-6">
            <div className="flex items-start gap-4">
              <div className={`mt-1 p-2 rounded-lg ${rule.is_active ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'}`}>
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-lg font-semibold">{rule.name}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${rule.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                    {rule.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
                  <p><span className="font-medium text-slate-700 dark:text-slate-300">Event:</span> {rule.event_name}</p>
                  <p><span className="font-medium text-slate-700 dark:text-slate-300">Template:</span> {rule.templates?.name || 'Unknown'}</p>
                  <p><span className="font-medium text-slate-700 dark:text-slate-300">Conditions:</span> {rule.conditions?.length || 0}</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Link href={`/rules/${rule.id}`} className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 px-3 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <Edit2 className="w-4 h-4" /> Edit
              </Link>
              <DeleteButton id={rule.id} type="rule" />
            </div>
          </div>
        ))}

        {(!rules || rules.length === 0) && (
          <div className="py-12 text-center bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
            <Settings2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1">No rules defined</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-4">Create rules to define when your templates should be sent.</p>
            <Link 
              href="/rules/new" 
              className="inline-flex bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg items-center gap-2 transition-colors font-medium"
            >
              <Plus className="w-4 h-4" /> Create Rule
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
