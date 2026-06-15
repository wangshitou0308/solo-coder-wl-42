import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  trend?: number;
  color: string;
  subtitle?: string;
}

const StatCard = ({ title, value, unit, icon: Icon, trend, color, subtitle }: StatCardProps) => {
  const colorClasses: Record<string, string> = {
    green: 'from-emerald-500 to-green-600',
    orange: 'from-orange-400 to-amber-600',
    blue: 'from-blue-400 to-indigo-600',
    purple: 'from-purple-400 to-violet-600',
    red: 'from-red-400 to-rose-600',
    cyan: 'from-cyan-400 to-teal-600',
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group hover:-translate-y-1">
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-gray-800">{value}</span>
              {unit && <span className="text-sm text-gray-500">{unit}</span>}
            </div>
            {subtitle && (
              <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
            )}
            {trend !== undefined && (
              <div className={`mt-2 flex items-center text-sm font-medium ${trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                <span>{trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%</span>
                <span className="text-gray-400 ml-1 text-xs">较上月</span>
              </div>
            )}
          </div>
          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
            <Icon size={28} className="text-white" />
          </div>
        </div>
      </div>
      <div className={`h-1 bg-gradient-to-r ${colorClasses[color]}`} />
    </div>
  );
};

export default StatCard;
