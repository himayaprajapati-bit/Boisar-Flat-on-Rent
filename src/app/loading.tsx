export default function GlobalLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6 animate-pulse">
      <div className="h-10 w-64 bg-slate-200 rounded-xl" />
      <div className="h-5 w-96 max-w-full bg-slate-200 rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-64 bg-white rounded-2xl border border-[#E6ECF5]" />
        ))}
      </div>
    </div>
  );
}
