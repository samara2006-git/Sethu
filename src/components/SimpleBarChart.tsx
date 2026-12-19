interface BarItem {
  label: string;
  value: number;
  max?: number;
  tone?: 'navy' | 'blue' | 'green' | 'amber' | 'crimson';
}

interface SimpleBarChartProps {
  title: string;
  subtitle?: string;
  items: BarItem[];
}

const TONE_CLASSES: Record<NonNullable<BarItem['tone']>, string> = {
  navy: 'bg-[#1B365D]',
  blue: 'bg-[#3B6998]',
  green: 'bg-[#1E7A56]',
  amber: 'bg-[#B45309]',
  crimson: 'bg-[#991B1B]',
};

export default function SimpleBarChart({ title, subtitle, items }: SimpleBarChartProps) {
  const maxVal = Math.max(1, ...items.map((i) => i.max ?? i.value));

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="mb-4">
        <h3 className="font-display text-sm font-semibold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="space-y-3">
        {items.map((item) => {
          const pct = Math.min(100, Math.round((item.value / (item.max || maxVal)) * 100));
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 font-medium truncate pr-3">{item.label}</span>
                <span className="font-mono-num text-slate-600 shrink-0">{item.value}</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-sm overflow-hidden">
                <div
                  className={`h-full rounded-sm transition-all duration-300 ${TONE_CLASSES[item.tone || 'navy']}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
