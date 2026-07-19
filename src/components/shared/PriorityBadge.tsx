import { Priority } from '../../db/database';

const config: Record<Priority, { color: string; dot: string; label: string }> = {
  Low: { color: 'text-slate-400', dot: 'bg-slate-400', label: 'Low' },
  Medium: { color: 'text-sky-400', dot: 'bg-sky-400', label: 'Medium' },
  High: { color: 'text-amber-400', dot: 'bg-amber-400', label: 'High' },
  Urgent: { color: 'text-rose-400', dot: 'bg-rose-400', label: 'Urgent' },
};

export function PriorityDot({ priority }: { priority: Priority }) {
  const c = config[priority];
  return <span className={`inline-block w-2 h-2 rounded-full ${c.dot} flex-shrink-0`} title={priority} />;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const c = config[priority];
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-medium ${c.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}
