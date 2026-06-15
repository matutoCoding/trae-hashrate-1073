import { useState, useMemo } from 'react';
import {
  MapPin, Trees, Search, Plus, Eye, Edit2,
  Layers, Mountain, Droplets, TrendingUp, Leaf,
} from 'lucide-react';
import { useGinsengStore } from '@/store';
import type { SiteStatus } from '@/types';
import { cn } from '@/lib/utils';

const STATUS_OPTIONS: SiteStatus[] = ['闲置', '育苗中', '移栽中', '遮阴管理', '待采收', '已采收'];

const STATUS_COLORS: Record<SiteStatus, { bg: string; text: string; dot: string; card: string }> = {
  '闲置': {
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    dot: 'bg-gray-400',
    card: 'from-gray-400 to-gray-500',
  },
  '育苗中': {
    bg: 'bg-forest-100',
    text: 'text-forest-700',
    dot: 'bg-forest-500',
    card: 'from-forest-400 to-forest-600',
  },
  '移栽中': {
    bg: 'bg-blue-100',
    text: 'text-blue-700',
    dot: 'bg-blue-500',
    card: 'from-blue-400 to-blue-600',
  },
  '遮阴管理': {
    bg: 'bg-cyan-100',
    text: 'text-cyan-700',
    dot: 'bg-cyan-500',
    card: 'from-cyan-400 to-cyan-600',
  },
  '待采收': {
    bg: 'bg-amber-100',
    text: 'text-amber-700',
    dot: 'bg-amber-500',
    card: 'from-amber-400 to-amber-600',
  },
  '已采收': {
    bg: 'bg-earth-100',
    text: 'text-earth-700',
    dot: 'bg-earth-500',
    card: 'from-earth-400 to-earth-600',
  },
};

function StatusTag({ status }: { status: SiteStatus }) {
  const color = STATUS_COLORS[status];
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
      color.bg, color.text
    )}>
      <span className={cn('w-1.5 h-1.5 rounded-full', color.dot)} />
      {status}
    </span>
  );
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  unit?: string;
  gradient?: string;
  iconBg?: string;
}

function StatCard({ icon: Icon, label, value, unit, gradient, iconBg }: StatCardProps) {
  return (
    <div className={cn(
      'relative overflow-hidden rounded-xl p-5 shadow-card',
      gradient ? `bg-gradient-to-br ${gradient}` : 'bg-white border border-earth-100'
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className={cn(
            'text-sm font-medium mb-1',
            gradient ? 'text-white/80' : 'text-earth-600'
          )}>{label}</p>
          <p className={cn(
            'text-2xl font-bold',
            gradient ? 'text-white' : 'text-earth-900'
          )}>
            {value}
            {unit && <span className={cn(
              'text-sm font-normal ml-1',
              gradient ? 'text-white/70' : 'text-earth-500'
            )}>{unit}</span>}
          </p>
        </div>
        <div className={cn(
          'w-10 h-10 rounded-lg flex items-center justify-center',
          iconBg || 'bg-forest-100'
        )}>
          <Icon className={cn(
            'w-5 h-5',
            gradient ? 'text-white' : 'text-forest-600'
          )} />
        </div>
      </div>
      {gradient && (
        <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-white/10" />
      )}
    </div>
  );
}

function StatusMiniCard({ status, count }: { status: SiteStatus; count: number }) {
  const color = STATUS_COLORS[status];
  return (
    <div className="bg-white rounded-xl p-4 border border-earth-100 shadow-card hover:shadow-soft transition-shadow">
      <div className="flex items-center gap-3">
        <div className={cn(
          'w-10 h-10 rounded-lg bg-gradient-to-br flex items-center justify-center',
          color.card
        )}>
          <span className="w-2.5 h-2.5 rounded-full bg-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-earth-500 truncate">{status}</p>
          <p className="text-lg font-bold text-earth-900">{count}</p>
        </div>
      </div>
    </div>
  );
}

export default function SiteSelection() {
  const { sites } = useGinsengStore();

  const [statusFilter, setStatusFilter] = useState<SiteStatus | '全部'>('全部');
  const [soilFilter, setSoilFilter] = useState<string>('全部');
  const [searchQuery, setSearchQuery] = useState('');

  const soilTypes = useMemo(() => {
    const types = new Set(sites.map(s => s.soilType));
    return ['全部', ...Array.from(types)];
  }, [sites]);

  const filteredSites = useMemo(() => {
    return sites.filter(site => {
      if (statusFilter !== '全部' && site.status !== statusFilter) return false;
      if (soilFilter !== '全部' && site.soilType !== soilFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!site.name.toLowerCase().includes(q) &&
            !site.location.toLowerCase().includes(q) &&
            !site.id.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [sites, statusFilter, soilFilter, searchQuery]);

  const totalSites = sites.length;
  const totalArea = sites.reduce((s, x) => s + x.areaMu, 0);
  const statusCounts = useMemo(() => {
    const counts: Record<SiteStatus, number> = {
      '闲置': 0, '育苗中': 0, '移栽中': 0, '遮阴管理': 0, '待采收': 0, '已采收': 0,
    };
    sites.forEach(s => { counts[s.status]++; });
    return counts;
  }, [sites]);

  const activeSites = sites.filter(s => s.status !== '闲置' && s.status !== '已采收').length;
  const avgAltitude = sites.length > 0
    ? Math.round(sites.reduce((s, x) => s + x.altitude, 0) / sites.length)
    : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Trees}
          label="总参地数量"
          value={totalSites}
          unit="块"
          gradient="from-forest-600 to-forest-800"
        />
        <StatCard
          icon={Layers}
          label="总面积数"
          value={totalArea}
          unit="亩"
          gradient="from-earth-500 to-earth-700"
        />
        <StatCard
          icon={TrendingUp}
          label="在产参地"
          value={activeSites}
          unit="块"
          iconBg="bg-forest-100"
        />
        <StatCard
          icon={Mountain}
          label="平均海拔"
          value={avgAltitude}
          unit="m"
          iconBg="bg-earth-100"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {STATUS_OPTIONS.map(status => (
          <StatusMiniCard key={status} status={status} count={statusCounts[status]} />
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-card border border-earth-100 overflow-hidden">
        <div className="p-4 border-b border-earth-100">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as SiteStatus | '全部')}
                  className="appearance-none pl-3 pr-9 py-2 rounded-lg border border-earth-200 bg-white text-earth-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 focus:border-forest-400 min-w-[140px]"
                >
                  <option value="全部">全部状态</option>
                  {STATUS_OPTIONS.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <Droplets className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-earth-400 pointer-events-none" />
              </div>

              <div className="relative">
                <select
                  value={soilFilter}
                  onChange={(e) => setSoilFilter(e.target.value)}
                  className="appearance-none pl-3 pr-9 py-2 rounded-lg border border-earth-200 bg-white text-earth-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 focus:border-forest-400 min-w-[160px]"
                >
                  {soilTypes.map(t => (
                    <option key={t} value={t}>
                      {t === '全部' ? '全部土壤类型' : t}
                    </option>
                  ))}
                </select>
                <Leaf className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-earth-400 pointer-events-none" />
              </div>

              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-earth-400" />
                <input
                  type="text"
                  placeholder="搜索参地名称、位置、编号..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-earth-200 bg-white text-earth-700 text-sm placeholder:text-earth-400 focus:outline-none focus:ring-2 focus:ring-forest-500/30 focus:border-forest-400"
                />
              </div>
            </div>

            <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-forest-gradient text-white font-medium text-sm shadow-lg shadow-forest-600/30 hover:shadow-xl hover:shadow-forest-600/40 hover:-translate-y-0.5 transition-all active:translate-y-0">
              <Plus className="w-4 h-4" />
              新增参地
            </button>
          </div>

          <div className="mt-3 pt-3 border-t border-earth-50 flex items-center gap-2 text-xs text-earth-500">
            <span>筛选结果：</span>
            <span className="font-semibold text-forest-600">{filteredSites.length}</span>
            <span>条 / 共</span>
            <span className="font-semibold text-earth-700">{sites.length}</span>
            <span>条记录</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-earth-50/80 border-b border-earth-100">
                <th className="px-4 py-3 text-left text-xs font-semibold text-earth-700 uppercase tracking-wider">编号</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-earth-700 uppercase tracking-wider">参地名称</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-earth-700 uppercase tracking-wider">位置</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-earth-700 uppercase tracking-wider">面积</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-earth-700 uppercase tracking-wider">坡度</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-earth-700 uppercase tracking-wider">土壤类型</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-earth-700 uppercase tracking-wider">海拔</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-earth-700 uppercase tracking-wider">郁闭度</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-earth-700 uppercase tracking-wider">状态</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-earth-700 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-50">
              {filteredSites.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-full bg-earth-100 flex items-center justify-center">
                        <MapPin className="w-8 h-8 text-earth-400" />
                      </div>
                      <p className="text-earth-500 text-sm">暂无匹配的参地数据</p>
                      <p className="text-earth-400 text-xs">请尝试调整筛选条件</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSites.map((site) => (
                  <tr
                    key={site.id}
                    className="hover:bg-forest-50/30 transition-colors group"
                  >
                    <td className="px-4 py-3.5 text-sm font-mono text-earth-500">{site.id}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-forest-100 flex items-center justify-center flex-shrink-0">
                          <Trees className="w-4 h-4 text-forest-600" />
                        </div>
                        <span className="font-medium text-earth-900">{site.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-earth-600 max-w-[220px]">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-earth-400 mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-1">{site.location}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-right">
                      <span className="font-semibold text-earth-800">{site.areaMu}</span>
                      <span className="text-earth-500 text-xs ml-1">亩</span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-center text-earth-600">{site.slope}</td>
                    <td className="px-4 py-3.5 text-sm text-center">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-earth-100 text-earth-700 text-xs font-medium">
                        {site.soilType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-right">
                      <span className="text-earth-800">{site.altitude}</span>
                      <span className="text-earth-500 text-xs ml-1">m</span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-right">
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-baseline gap-1">
                          <span className="font-semibold text-earth-800">{site.canopyCoverage}</span>
                          <span className="text-earth-500 text-xs">%</span>
                        </div>
                        <div className="w-20 h-1.5 rounded-full bg-earth-100 overflow-hidden">
                          <div
                            className="h-full bg-forest-500 rounded-full transition-all"
                            style={{ width: `${site.canopyCoverage}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <StatusTag status={site.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          title="查看详情"
                          className="p-1.5 rounded-md text-earth-500 hover:text-forest-600 hover:bg-forest-50 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          title="编辑"
                          className="p-1.5 rounded-md text-earth-500 hover:text-earth-700 hover:bg-earth-100 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredSites.length > 0 && (
          <div className="px-4 py-3 border-t border-earth-100 bg-earth-50/40 flex items-center justify-between text-sm">
            <p className="text-earth-500">
              显示 <span className="font-medium text-earth-700">1</span> -
              <span className="font-medium text-earth-700"> {filteredSites.length}</span> 条，
              共 <span className="font-medium text-earth-700">{filteredSites.length}</span> 条记录
            </p>
            <div className="flex items-center gap-1">
              <button className="px-3 py-1 rounded-md bg-white border border-earth-200 text-earth-500 text-xs hover:border-earth-300 hover:text-earth-700 disabled:opacity-50 disabled:cursor-not-allowed" disabled>
                上一页
              </button>
              <button className="px-3 py-1 rounded-md bg-forest-600 text-white text-xs shadow-sm">
                1
              </button>
              <button className="px-3 py-1 rounded-md bg-white border border-earth-200 text-earth-500 text-xs hover:border-earth-300 hover:text-earth-700 disabled:opacity-50 disabled:cursor-not-allowed" disabled>
                下一页
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
