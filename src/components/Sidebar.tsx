import Link from 'next/link';
import { LayoutDashboard, Mail, GitPullRequest, Settings, TerminalSquare } from 'lucide-react';

export default function Sidebar() {
  return (
    <div className="w-64 bg-slate-950 text-slate-300 h-screen flex flex-col p-4 border-r border-slate-800">
      <div className="flex items-center gap-2 mb-8 px-2 text-white">
        <Mail className="w-6 h-6 text-indigo-500" />
        <span className="font-bold text-lg tracking-tight">Email Unchained</span>
      </div>

      <nav className="flex-1 space-y-2">
        <Link href="/" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-900 hover:text-white transition-colors">
          <LayoutDashboard className="w-5 h-5" />
          Dashboard
        </Link>
        <Link href="/templates" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-900 hover:text-white transition-colors">
          <TerminalSquare className="w-5 h-5" />
          Templates
        </Link>
        <Link href="/rules" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-900 hover:text-white transition-colors">
          <GitPullRequest className="w-5 h-5" />
          Rules & Triggers
        </Link>
        <Link href="/logs" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-900 hover:text-white transition-colors">
          <Settings className="w-5 h-5" />
          Logs
        </Link>
      </nav>

      <div className="mt-auto px-2 py-4 border-t border-slate-800">
        <p className="text-xs text-slate-500 text-center">Copyright @ Prajwal Singh 2026</p>
        <p className="text-xs text-slate-500 text-center"> All rights reserved</p>
      </div>
    </div>
  );
}
