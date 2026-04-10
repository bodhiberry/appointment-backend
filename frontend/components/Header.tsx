import { ChevronDown } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-slate-700">
          <span className="font-medium">English</span>
          <ChevronDown size={14} className="text-slate-500" />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-slate-700">
          <a href="#about" className="transition hover:text-slate-900">
            About
          </a>
          <a href="#profile-details" className="transition hover:text-slate-900">
            Details
          </a>
          <a href="#contact" className="transition hover:text-slate-900">
            Contact
          </a>
        </div>
      </div>
    </header>
  );
}
