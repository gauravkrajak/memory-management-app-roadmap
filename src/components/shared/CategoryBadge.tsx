import React from 'react';
import { Category } from '../../db/database';
import {
  User, Briefcase, DollarSign, Code2, Heart, FileText, Lightbulb, Target
} from 'lucide-react';

const config: Record<Category, { icon: React.ReactNode; color: string; bg: string }> = {
  Personal: { icon: <User size={12} />, color: 'text-sky-400', bg: 'bg-sky-400/15' },
  Work: { icon: <Briefcase size={12} />, color: 'text-violet-400', bg: 'bg-violet-400/15' },
  Finance: { icon: <DollarSign size={12} />, color: 'text-emerald-400', bg: 'bg-emerald-400/15' },
  Coding: { icon: <Code2 size={12} />, color: 'text-indigo-400', bg: 'bg-indigo-400/15' },
  Health: { icon: <Heart size={12} />, color: 'text-rose-400', bg: 'bg-rose-400/15' },
  Documents: { icon: <FileText size={12} />, color: 'text-amber-400', bg: 'bg-amber-400/15' },
  Ideas: { icon: <Lightbulb size={12} />, color: 'text-yellow-400', bg: 'bg-yellow-400/15' },
  Goals: { icon: <Target size={12} />, color: 'text-orange-400', bg: 'bg-orange-400/15' },
};

export function CategoryBadge({ category }: { category: Category }) {
  const c = config[category];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${c.color} ${c.bg}`}>
      {c.icon}
      {category}
    </span>
  );
}

export function categoryIcon(category: Category) {
  return config[category]?.icon;
}

export function categoryColor(category: Category) {
  return config[category]?.color || 'text-slate-400';
}

export function categoryBg(category: Category) {
  return config[category]?.bg || 'bg-slate-400/15';
}
