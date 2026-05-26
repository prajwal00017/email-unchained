import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { Plus, Edit2, Code2 } from 'lucide-react';
import AIHelper from '@/components/AIHelper';
import DeleteButton from '@/components/DeleteButton';

export const revalidate = 0;

export default async function TemplatesPage() {
  const { data: templates } = await supabase.from('templates').select('*').order('created_at', { ascending: false });

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Templates</h1>
        <Link 
          href="/templates/new" 
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium"
        >
          <Plus className="w-4 h-4" /> New Template
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {templates?.map((template) => (
          <div key={template.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm flex flex-col hover:border-indigo-500/50 transition-colors">
            <div className="p-6 flex-1">
              <h3 className="text-xl font-semibold mb-2 text-slate-900 dark:text-white">{template.name}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2">{template.subject}</p>
              
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg text-xs font-mono text-slate-600 dark:text-slate-400 max-h-32 overflow-hidden relative">
                {template.body_html}
                <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-50 dark:from-slate-800/50 to-transparent"></div>
              </div>
            </div>
            <div className="border-t border-slate-200 dark:border-slate-800 p-4 bg-slate-50 dark:bg-slate-950/50 flex justify-end gap-2">
              <Link href={`/templates/${template.id}`} className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 px-3 py-1.5 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors">
                <Edit2 className="w-4 h-4" /> Edit
              </Link>
              <DeleteButton id={template.id} type="template" />
            </div>
          </div>
        ))}

        {(!templates || templates.length === 0) && (
          <div className="col-span-full py-12 text-center bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
            <Code2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1">No templates yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-4">Create your first email template to get started.</p>
            <Link 
              href="/templates/new" 
              className="inline-flex bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg items-center gap-2 transition-colors font-medium"
            >
              <Plus className="w-4 h-4" /> Create Template
            </Link>
          </div>
        )}
      </div>
      
      <AIHelper />
    </div>
  );
}
