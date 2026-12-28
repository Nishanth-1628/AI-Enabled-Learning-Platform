export default function ProtectedLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-28 rounded-3xl bg-slate-900/80 border border-slate-800/80" />
      <div className="grid sm:grid-cols-3 gap-5">
        <div className="h-32 rounded-2xl bg-slate-900/70 border border-slate-800/80" />
        <div className="h-32 rounded-2xl bg-slate-900/70 border border-slate-800/80" />
        <div className="h-32 rounded-2xl bg-slate-900/70 border border-slate-800/80" />
      </div>
      <div className="h-64 rounded-2xl bg-slate-900/60 border border-slate-800/80" />
    </div>
  );
}
