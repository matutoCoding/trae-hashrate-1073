import { Bell, Search, Calendar, RefreshCw } from 'lucide-react';
import { useGinsengStore } from '@/store';

export default function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  const diseaseAlerts = useGinsengStore(s => s.diseaseRecords.filter(d => d.status !== '已治愈').length);
  const pendingWeighing = useGinsengStore(s => s.salesOrders.filter(o => o.status === '待过磅').length);
  const totalAlerts = diseaseAlerts + pendingWeighing;

  const today = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  });

  return (
    <header className="h-16 bg-white border-b border-earth-100 flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex items-center gap-5">
        <div>
          <h2 className="text-lg font-serif font-bold text-forest-800 flex items-center gap-2">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-earth-600 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-earth-400" />
          <input
            type="text"
            placeholder="搜索参地、订单、客户..."
            className="w-64 pl-9 pr-4 py-2 text-sm bg-earth-50 border border-earth-200 rounded-lg focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 transition-all placeholder:text-earth-400"
          />
        </div>

        <button className="p-2 text-earth-500 hover:text-forest-700 hover:bg-forest-50 rounded-lg transition-all">
          <RefreshCw className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg">
          <Calendar className="w-4 h-4 text-amber-600" />
          <span className="text-xs text-amber-800 font-medium">{today}</span>
        </div>

        <button className="relative p-2 text-earth-500 hover:text-ginseng-600 hover:bg-ginseng-50 rounded-lg transition-all">
          <Bell className="w-4 h-4" />
          {totalAlerts > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-ginseng-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
              {totalAlerts}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
