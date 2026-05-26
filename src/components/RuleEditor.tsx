"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { saveRule } from '@/app/actions';
import DeleteButton from '@/components/DeleteButton';

export default function RuleEditor({ initialData, templates }: { initialData?: any, templates: any[] }) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    event_name: initialData?.event_name || '',
    template_id: initialData?.template_id || '',
    is_active: initialData?.is_active ?? true,
    config: initialData?.config || { send_once_per_user: false }
  });

  const [conditions, setConditions] = useState<any[]>(initialData?.conditions || []);

  const handleSave = async () => {
    if (!formData.name || !formData.event_name || !formData.template_id) {
      return alert('Please fill in all required fields (Name, Event, Template)');
    }

    setIsSaving(true);
    const payload = {
      ...formData,
      conditions
    };

    try {
      if (initialData?.id) {
        await saveRule(payload, initialData.id);
      } else {
        await saveRule(payload);
      }
      router.push('/rules');
      router.refresh();
    } catch (err) {
      console.error(err);
      alert('Failed to save rule');
    } finally {
      setIsSaving(false);
    }
  };

  const addCondition = () => {
    setConditions([...conditions, { field: '', operator: 'eq', value: '' }]);
  };

  const updateCondition = (index: number, key: string, value: any) => {
    const newConditions = [...conditions];
    newConditions[index][key] = value;
    setConditions(newConditions);
  };

  const removeCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 max-w-4xl mx-auto w-full">
      <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="flex items-center gap-4">
          <Link href="/rules" className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold">{initialData ? 'Edit Rule' : 'New Rule'}</h1>
        </div>
        <div className="flex items-center gap-3">
          {initialData?.id && (
            <DeleteButton id={initialData.id} type="rule" />
          )}
          <button 
            onClick={handleSave} 
            disabled={isSaving}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> {isSaving ? 'Saving...' : 'Save Rule'}
          </button>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Basic Info */}
        <div className="bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <h2 className="text-lg font-semibold border-b border-slate-100 dark:border-slate-800 pb-2">Trigger Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Rule Name</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., Onboarding Welcome"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Event Name</label>
              <input 
                type="text" 
                value={formData.event_name}
                onChange={e => setFormData({ ...formData, event_name: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                placeholder="e.g., plan_upgraded"
              />
              <p className="text-xs text-slate-500 mt-1">The exact event name sent by your application.</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Action: Send Template</label>
            <select 
              value={formData.template_id}
              onChange={e => setFormData({ ...formData, template_id: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select a template...</option>
              {templates.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.is_active}
                onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
              />
              <span className="text-sm font-medium">Rule is Active</span>
            </label>
          </div>
        </div>

        {/* Conditions */}
        <div className="bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h2 className="text-lg font-semibold">Conditions</h2>
            <button onClick={addCondition} className="text-sm text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1 hover:underline">
              <Plus className="w-4 h-4" /> Add Condition
            </button>
          </div>

          {conditions.length === 0 ? (
            <p className="text-sm text-slate-500">This rule will trigger every time the event occurs.</p>
          ) : (
            <div className="space-y-3">
              {conditions.map((cond, i) => (
                <div key={i} className="flex flex-col sm:flex-row items-center gap-3 bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-sm font-medium text-slate-500 w-12">If</span>
                  <input 
                    type="text" 
                    placeholder="plan" 
                    value={cond.field}
                    onChange={e => updateCondition(i, 'field', e.target.value)}
                    className="flex-1 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                  <select 
                    value={cond.operator}
                    onChange={e => updateCondition(i, 'operator', e.target.value)}
                    className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="eq">Equals (==)</option>
                    <option value="neq">Not Equals (!=)</option>
                    <option value="contains">Contains</option>
                    <option value="gt">Greater Than (&gt;)</option>
                    <option value="lt">Less Than (&lt;)</option>
                  </select>
                  <input 
                    type="text" 
                    placeholder="pro" 
                    value={cond.value}
                    onChange={e => updateCondition(i, 'value', e.target.value)}
                    className="flex-1 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button onClick={() => removeCondition(i)} className="p-2 text-slate-400 hover:text-rose-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Configuration Constraints */}
        <div className="bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <h2 className="text-lg font-semibold border-b border-slate-100 dark:border-slate-800 pb-2">Constraints</h2>
          
          <label className="flex items-start gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              checked={formData.config.send_once_per_user}
              onChange={e => setFormData({ ...formData, config: { ...formData.config, send_once_per_user: e.target.checked } })}
              className="mt-1 w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
            />
            <div>
              <span className="text-sm font-medium block">Send once per user</span>
              <span className="text-sm text-slate-500">If checked, this rule will never send the same template twice to the same email address.</span>
            </div>
          </label>
        </div>

      </div>
    </div>
  );
}
