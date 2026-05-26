import { supabase } from '@/lib/supabase';
import RuleEditor from '@/components/RuleEditor';
import { notFound } from 'next/navigation';

export const revalidate = 0;

export default async function EditRulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const [{ data: rule }, { data: templates }] = await Promise.all([
    supabase.from('rules').select('*').eq('id', id).single(),
    supabase.from('templates').select('id, name').order('name')
  ]);

  if (!rule) {
    notFound();
  }

  return <RuleEditor initialData={rule} templates={templates || []} />;
}
