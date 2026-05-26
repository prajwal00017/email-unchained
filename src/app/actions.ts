"use server";

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function saveTemplate(formData: any, id?: string) {
  if (id) {
    const { error } = await supabase.from('templates').update(formData).eq('id', id);
    if (error) throw new Error(error.message);
    revalidatePath('/templates');
    revalidatePath('/');
    return { id };
  } else {
    const { data, error } = await supabase.from('templates').insert(formData).select().single();
    if (error) throw new Error(error.message);
    revalidatePath('/templates');
    revalidatePath('/');
    return data;
  }
}

export async function saveRule(formData: any, id?: string) {
  if (id) {
    const { error } = await supabase.from('rules').update(formData).eq('id', id);
    if (error) throw new Error(error.message);
    revalidatePath('/rules');
    revalidatePath('/');
    return { id };
  } else {
    const { data, error } = await supabase.from('rules').insert(formData).select().single();
    if (error) throw new Error(error.message);
    revalidatePath('/rules');
    revalidatePath('/');
    return data;
  }
}

export async function deleteTemplate(id: string) {
  const { error } = await supabase.from('templates').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/templates');
  revalidatePath('/');
}

export async function deleteRule(id: string) {
  const { error } = await supabase.from('rules').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/rules');
  revalidatePath('/');
}
