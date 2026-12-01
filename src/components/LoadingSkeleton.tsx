export function HeroSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 aspect-[16/10] rounded-2xl bg-zinc-200/70" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-5 w-24 rounded-full bg-zinc-200/80" />
          <div className="h-9 w-full rounded-lg bg-zinc-200/80" />
          <div className="h-9 w-4/5 rounded-lg bg-zinc-200/80" />
          <div className="h-4 w-full rounded bg-zinc-200/60" />
          <div className="h-4 w-5/6 rounded bg-zinc-200/60" />
          <div className="pt-2 h-11 w-40 rounded-full bg-zinc-200/80" />
        </div>
      </div>
    </div>
  );
}

export function ArticleGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-[#E7E2DA] bg-white overflow-hidden"
        >
          <div className="aspect-[16/10] bg-zinc-200/70" />
          <div className="p-6 space-y-3">
            <div className="h-4 w-20 rounded-full bg-zinc-200/80" />
            <div className="h-6 w-full rounded bg-zinc-200/80" />
            <div className="h-6 w-3/4 rounded bg-zinc-200/80" />
            <div className="h-4 w-full rounded bg-zinc-200/60" />
            <div className="h-4 w-2/3 rounded bg-zinc-200/60" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ArticleDetailSkeleton() {
  return (
    <div className="animate-pulse max-w-3xl mx-auto py-8 space-y-6">
      <div className="h-4 w-48 rounded bg-zinc-200/70" />
      <div className="h-11 w-full rounded-lg bg-zinc-200/80" />
      <div className="h-11 w-3/4 rounded-lg bg-zinc-200/80" />
      <div className="h-5 w-64 rounded bg-zinc-200/70" />
      <div className="aspect-[16/9] w-full rounded-2xl bg-zinc-200/70" />
      <div className="space-y-3 pt-4">
        <div className="h-4 w-full rounded bg-zinc-200/60" />
        <div className="h-4 w-full rounded bg-zinc-200/60" />
        <div className="h-4 w-5/6 rounded bg-zinc-200/60" />
        <div className="h-4 w-full rounded bg-zinc-200/60" />
      </div>
    </div>
  );
}
