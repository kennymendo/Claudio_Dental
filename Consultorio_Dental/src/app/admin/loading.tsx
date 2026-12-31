export default function Loading() {
  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <div className="h-32 animate-pulse rounded-3xl bg-gradient-to-br from-petrol/80 via-petrol-deep/80 to-ink/80" />
      <div className="mt-4 h-14 animate-pulse rounded-2xl bg-white/50" />
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/60" />
        ))}
      </div>
      <div className="mt-5 h-16 animate-pulse rounded-2xl bg-white/60" />
      <div className="mt-5 h-96 animate-pulse rounded-2xl bg-white/60" />
    </main>
  );
}
