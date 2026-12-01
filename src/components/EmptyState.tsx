import type { ReactNode } from 'react';
import { Feather } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-3xl border border-dashed border-[#D6CFC4] bg-white/80 px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF2F6] text-[#D92B6B]">
        <Feather className="h-5 w-5" />
      </div>
      <h3 className="mt-4 font-editorial text-2xl font-semibold text-zinc-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-600">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
