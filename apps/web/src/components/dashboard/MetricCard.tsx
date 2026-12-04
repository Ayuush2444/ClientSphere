import type { LucideIcon } from "lucide-react";

export default function MetricCard({
  title,
  value,
  change,
  icon: Icon,
}: {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-slate-900">{value}</h2>
      <p className="mt-2 text-xs font-medium text-emerald-600">{change}</p>
    </div>
  );
}
