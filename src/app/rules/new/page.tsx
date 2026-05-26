import { supabase } from '@/lib/supabase';
import RuleEditor from '@/components/RuleEditor';

export const revalidate = 0;

export default async function NewRulePage() {
  const { data: templates } = await supabase.from('templates').select('id, name').order('name');
  
  return <RuleEditor templates={templates || []} />;
}
