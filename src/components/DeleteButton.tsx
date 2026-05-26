"use client";

import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { deleteTemplate, deleteRule } from '@/app/actions';

export default function DeleteButton({ id, type }: { id: string, type: 'template' | 'rule' }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete this ${type}?`)) return;
    
    setIsDeleting(true);
    try {
      if (type === 'template') {
        await deleteTemplate(id);
        router.push('/templates');
      } else {
        await deleteRule(id);
        router.push('/rules');
      }
      router.refresh();
    } catch (error) {
      console.error(error);
      alert(`Failed to delete ${type}`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button 
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-sm font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 flex items-center gap-1 px-3 py-1.5 rounded-md hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors disabled:opacity-50"
    >
      <Trash2 className="w-4 h-4" /> {isDeleting ? 'Deleting...' : 'Delete'}
    </button>
  );
}
