import { supabase } from '@/lib/supabase';
import TemplateEditor from '@/components/TemplateEditor';
import { notFound } from 'next/navigation';

export default async function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: template } = await supabase
    .from('templates')
    .select('*')
    .eq('id', id)
    .single();

  if (!template) {
    notFound();
  }

  return <TemplateEditor initialData={template} />;
}
