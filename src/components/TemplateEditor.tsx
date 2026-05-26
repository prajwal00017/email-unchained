"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Save, Play } from 'lucide-react';
import Link from 'next/link';
import { saveTemplate } from '@/app/actions';
import DeleteButton from '@/components/DeleteButton';

export default function TemplateEditor({ initialData }: { initialData?: any }) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    subject: initialData?.subject || '',
    body_html: initialData?.body_html || '',
  });

  const [testEmail, setTestEmail] = useState('');
  const [testPayload, setTestPayload] = useState('{\n  "user": {\n    "name": "Alice"\n  }\n}');
  const [isTesting, setIsTesting] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (initialData?.id) {
        await saveTemplate(formData, initialData.id);
      } else {
        const data = await saveTemplate(formData);
        router.push(`/templates/${data.id}`);
        return;
      }
      router.refresh();
      alert('Template saved!');
    } catch (err) {
      console.error(err);
      alert('Failed to save template');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    if (!testEmail) return alert('Enter a test email address');
    setIsTesting(true);
    try {
      const payloadObj = JSON.parse(testPayload);
      const res = await fetch('/api/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: testEmail,
          subject: formData.subject,
          html: formData.body_html,
          payload: payloadObj,
          template_id: initialData?.id,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert('Test email sent successfully!');
      } else {
        alert('Error sending test email: ' + data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to send test email. Check payload JSON.');
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="flex items-center gap-4">
          <Link href="/templates" className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold">{initialData ? 'Edit Template' : 'New Template'}</h1>
        </div>
        <div className="flex items-center gap-3">
          {initialData?.id && (
            <DeleteButton id={initialData.id} type="template" />
          )}
          <button 
            onClick={handleSave} 
            disabled={isSaving}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> {isSaving ? 'Saving...' : 'Save Template'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 flex flex-col md:flex-row gap-6">
        {/* Editor Area */}
        <div className="flex-1 space-y-6">
          <div className="bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Template Name</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., Welcome to Pro Plan"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Subject Line</label>
              <input 
                type="text" 
                value={formData.subject}
                onChange={e => setFormData({ ...formData, subject: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., Welcome {{user.name}}!"
              />
              <p className="text-xs text-slate-500 mt-1">Use {'{{variable}}'} for dynamic content.</p>
            </div>
            <div className="flex-1 flex flex-col h-full min-h-[400px]">
              <label className="block text-sm font-medium mb-1">Email Body (HTML)</label>
              <textarea 
                value={formData.body_html}
                onChange={e => setFormData({ ...formData, body_html: e.target.value })}
                className="flex-1 w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="<h1>Hi {{user.name}}</h1>..."
              />
            </div>
          </div>
        </div>

        {/* Sidebar Panel for Testing */}
        <div className="w-full md:w-80 space-y-6">
          <div className="bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Play className="w-4 h-4 text-indigo-500" /> Test Send
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1 text-slate-500">Test Email Address</label>
                <input 
                  type="email" 
                  value={testEmail}
                  onChange={e => setTestEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="test@example.com"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-slate-500">Test Payload (JSON)</label>
                <textarea 
                  value={testPayload}
                  onChange={e => setTestPayload(e.target.value)}
                  className="w-full h-40 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md px-3 py-2 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <button 
                onClick={handleTest}
                disabled={isTesting}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
              >
                {isTesting ? 'Sending...' : 'Send Test'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
