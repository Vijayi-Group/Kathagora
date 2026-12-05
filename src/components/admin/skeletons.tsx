export function PanelSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-10">
      <div className="skeleton mb-3 h-4 w-32" />
      <div className="skeleton mb-10 h-10 w-72" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-32 rounded-3xl" />
        ))}
      </div>
      <div className="skeleton mt-6 h-80 rounded-3xl" />
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-10">
      <div className="skeleton mb-3 h-4 w-24" />
      <div className="skeleton mb-10 h-10 w-56" />
      <div className="skeleton mb-6 h-11 w-full rounded-2xl" />
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-20 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function EditorSkeleton() {
  return (
    <div>
      <div className="h-16 border-b border-line" />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:px-10 xl:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <div className="skeleton h-14 w-3/4" />
          <div className="skeleton h-6 w-1/2" />
          <div className="skeleton mt-8 h-12 w-full rounded-2xl" />
          <div className="skeleton h-96 w-full rounded-2xl" />
        </div>
        <div className="space-y-4">
          <div className="skeleton h-40 rounded-3xl" />
          <div className="skeleton h-64 rounded-3xl" />
        </div>
      </div>
    </div>
  );
}
