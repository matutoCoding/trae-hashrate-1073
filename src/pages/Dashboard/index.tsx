import { useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ComposedChart, Area
} from 'recharts';
import {
  Leaf, TrendingUp, TrendingDown, DollarSign, AlertTriangle,
  ListTodo, Factory, Calendar, Package, ChevronRight, Bug,
  MapPin, User, Clock, CheckCircle, AlertCircle
} from 'lucide-react';
import { useGinsengStore } from '@/store';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ElementType;
  trend?: number;
  color: 'forest' | 'earth' | 'ginseng' | 'amber';
}

const colorMap = {
  forest: {
    bg: 'bg-gradient-to-br from-forest-500/10 to-forest-600/5',
    border: 'border-forest-400/20',
    iconBg: 'bg-gradient-to-br from-forest-500 to-forest-700',
    iconShadow: 'shadow-forest-500/30',
    text: 'text-forest-700',
    accent: 'text-forest-600',
  },
  earth: {
    bg: 'bg-gradient-to-br from-earth-500/10 to-earth-600/5',
    border: 'border-earth-400/20',
    iconBg: 'bg-gradient-to-br from-earth-500 to-earth-700',
    iconShadow: 'shadow-earth-500/30',
    text: 'text-earth-700',
    accent: 'text-earth-600',
  },
  ginseng: {
    bg: 'bg-gradient-to-br from-ginseng-500/10 to-ginseng-600/5',
    border: 'border-ginseng-400/20',
    iconBg: 'bg-gradient-to-br from-ginseng-500 to-ginseng-700',
    iconShadow: 'shadow-ginseng-500/30',
    text: 'text-ginseng-700',
    accent: 'text-ginseng-600',
  },
  amber: {
    bg: 'bg-gradient-to-br from-amber-500/10 to-amber-600/5',
    border: 'border-amber-400/20',
    iconBg: 'bg-gradient-to-br from-amber-500 to-amber-700',
    iconShadow: 'shadow-amber-500/30',
    text: 'text-amber-700',
    accent: 'text-amber-600',
  },
};

function StatCard({ title, value, unit, icon: Icon, trend, color }: StatCardProps) {
  const colors = colorMap[color];
  const trendPositive = trend !== undefined && trend >= 0;

  return (
    <div className={cn(
      'relative overflow-hidden rounded-2xl p-5 border backdrop-blur-sm',
      'transition-all duration-300 hover:scale-[1.02] hover:shadow-lg',
      colors.bg,
      colors.border
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className={cn('text-sm font-medium mb-2', colors.text)}>{title}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-slate-800 tracking-tight">{value}</span>
            {unit && <span className={cn('text-sm font-medium', colors.accent)}>{unit}</span>}
          </div>
          {trend !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {trendPositive ? (
                <TrendingUp className="w-4 h-4 text-forest-600" />
              ) : (
                <TrendingDown className="w-4 h-4 text-ginseng-600" />
              )}
              <span className={cn(
                'text-xs font-medium',
                trendPositive ? 'text-forest-600' : 'text-ginseng-600'
              )}>
                {trendPositive ? '+' : ''}{trend.toFixed(1)}%
              </span>
              <span className="text-xs text-slate-500 ml-1">较上月</span>
            </div>
          )}
        </div>
        <div className={cn(
          'w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg',
          colors.iconBg,
          colors.iconShadow
        )}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <div className={cn(
        'absolute -bottom-10 -right-10 w-32 h-32 rounded-full opacity-10 blur-2xl',
        colors.iconBg
      )} />
    </div>
  );
}

const severityMap = {
  轻微: { color: 'bg-amber-100 text-amber-700 border-amber-200' },
  中度: { color: 'bg-ginseng-100 text-ginseng-700 border-ginseng-200' },
  严重: { color: 'bg-ginseng-600 text-white border-ginseng-700' },
};

const statusMap = {
  待处理: { icon: AlertCircle, color: 'text-ginseng-600', bg: 'bg-ginseng-50' },
  处理中: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
  已治愈: { icon: CheckCircle, color: 'text-forest-600', bg: 'bg-forest-50' },
};

export default function Dashboard() {
  const {
    getDashboardStats,
    monthlySales,
    sowingProgress,
    diseaseRecords,
    salesOrders,
    processingRecords,
    getSiteNameById,
  } = useGinsengStore();

  const stats = getDashboardStats();

  const activeDiseases = useMemo(() =>
    diseaseRecords.filter(d => d.status !== '已治愈')
      .sort((a, b) => {
        const severityRank = { 严重: 0, 中度: 1, 轻微: 2 };
        return severityRank[a.severity] - severityRank[b.severity];
      }),
    [diseaseRecords]
  );

  const todoItems = useMemo(() => {
    const todos: Array<{ id: string; title: string; type: string; priority: 'high' | 'medium' | 'low'; date: string }> = [];

    salesOrders
      .filter(o => o.status === '待过磅')
      .forEach(o => todos.push({
        id: o.id,
        title: `订单 ${o.orderNo} 待过磅`,
        type: '销售',
        priority: 'high',
        date: o.orderDate,
      }));

    diseaseRecords
      .filter(d => d.status === '待处理')
      .forEach(d => todos.push({
        id: d.id,
        title: `${getSiteNameById(d.siteId)} ${d.diseaseType}待处理`,
        type: '病害',
        priority: d.severity === '严重' ? 'high' : d.severity === '中度' ? 'medium' : 'low',
        date: d.foundDate,
      }));

    processingRecords
      .filter(p => p.status === '进行中')
      .forEach(p => todos.push({
        id: p.id,
        title: `${p.processType} 加工中`,
        type: '加工',
        priority: 'medium',
        date: p.startDate,
      }));

    return todos.slice(0, 6);
  }, [salesOrders, diseaseRecords, processingRecords, getSiteNameById]);

  const recentActivities = useMemo(() => {
    const activities: Array<{ id: string; text: string; time: string; icon: React.ElementType; color: string }> = [];

    salesOrders.slice(-4).forEach(o => activities.push({
      id: o.id,
      text: `订单 ${o.orderNo} 已创建 · ${o.productName} ${o.weightKg}kg`,
      time: o.orderDate,
      icon: Package,
      color: 'text-forest-600 bg-forest-50',
    }));

    diseaseRecords.slice(-3).forEach(d => activities.push({
      id: d.id,
      text: `${getSiteNameById(d.siteId)} 发现${d.diseaseType}`,
      time: d.foundDate,
      icon: Bug,
      color: 'text-ginseng-600 bg-ginseng-50',
    }));

    processingRecords.filter(p => p.status === '已完成').slice(-2).forEach(p => activities.push({
      id: p.id,
      text: `${p.processType} 已完成`,
      time: p.endDate || p.startDate,
      icon: Factory,
      color: 'text-earth-600 bg-earth-50',
    }));

    return activities
      .sort((a, b) => b.time.localeCompare(a.time))
      .slice(0, 6);
  }, [salesOrders, diseaseRecords, processingRecords, getSiteNameById]);

  const priorityMap = {
    high: { dot: 'bg-ginseng-500', label: '紧急' },
    medium: { dot: 'bg-amber-500', label: '一般' },
    low: { dot: 'text-forest-500', label: '低' },
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4">
        <StatCard
          title="参地总数"
          value={stats.totalAreaMu}
          unit="亩"
          icon={Leaf}
          trend={3.2}
          color="forest"
        />
        <StatCard
          title="今年采收量"
          value={stats.harvestThisYear.toLocaleString()}
          unit="kg"
          icon={Calendar}
          trend={15.6}
          color="earth"
        />
        <StatCard
          title="本月销售额"
          value={(stats.salesThisMonth / 10000).toFixed(1)}
          unit="万元"
          icon={DollarSign}
          trend={42.8}
          color="amber"
        />
        <StatCard
          title="待办任务"
          value={stats.pendingTasks}
          unit="项"
          icon={ListTodo}
          trend={-5.3}
          color="ginseng"
        />
        <StatCard
          title="病害预警"
          value={stats.diseaseAlerts}
          unit="条"
          icon={AlertTriangle}
          trend={-12.5}
          color="ginseng"
        />
        <StatCard
          title="加工中任务"
          value={stats.processingTasks}
          unit="个"
          icon={Factory}
          trend={0}
          color="earth"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/60 shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">月度销售额趋势</h3>
                <p className="text-sm text-slate-500 mt-0.5">2025年度销售数据分析</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="w-3 h-3 rounded-sm bg-forest-500" /> 销售额
                <span className="w-3 h-0.5 bg-amber-500 ml-2" /> 趋势
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlySales} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#549341" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#549341" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${(v / 10000).toFixed(0)}万`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                    }}
                    formatter={(value: number) => [`¥${value.toLocaleString()}`, '销售额']}
                  />
                  <Area
                    type="monotone"
                    dataKey="销售额"
                    stroke="transparent"
                    fill="url(#colorSales)"
                  />
                  <Bar
                    dataKey="销售额"
                    fill="#549341"
                    radius={[6, 6, 0, 0]}
                    barSize={28}
                    opacity={0.9}
                  />
                  <Line
                    type="monotone"
                    dataKey="销售额"
                    stroke="#f4b942"
                    strokeWidth={2.5}
                    dot={{ fill: '#f4b942', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#e04258' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/60 shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">历年生产投入面积</h3>
                <p className="text-sm text-slate-500 mt-0.5">各生产环节面积分布（单位：亩）</p>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-forest-500" /> 育苗</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-earth-500" /> 移栽</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-500" /> 遮阴</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-ginseng-500" /> 采收</span>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sowingProgress} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="年份"
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                    }}
                    formatter={(value: number, name: string) => [`${value} 亩`, name]}
                  />
                  <Legend wrapperStyle={{ paddingTop: '16px' }} />
                  <Bar dataKey="育苗" stackId="a" fill="#549341" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="移栽" stackId="a" fill="#b47344" />
                  <Bar dataKey="遮阴" stackId="a" fill="#f4b942" />
                  <Bar dataKey="采收" stackId="a" fill="#e04258" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-ginseng-50 via-white to-amber-50/50 backdrop-blur-md rounded-2xl border border-ginseng-200/40 shadow-card overflow-hidden">
            <div className="px-6 py-4 border-b border-ginseng-100/60 bg-gradient-to-r from-ginseng-500/5 to-amber-500/5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-ginseng-500/10 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-ginseng-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-slate-800">病害预警</h3>
                    <p className="text-xs text-slate-500">未治愈病害记录</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-ginseng-100 text-ginseng-700 border border-ginseng-200">
                  {activeDiseases.length} 条
                </span>
              </div>
            </div>
            <div className="p-4 space-y-3 max-h-[520px] overflow-y-auto">
              {activeDiseases.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  <CheckCircle className="w-10 h-10 mx-auto mb-2 text-forest-400" />
                  <p>暂无病害预警</p>
                </div>
              ) : (
                activeDiseases.map((d) => {
                  const sev = severityMap[d.severity];
                  const st = statusMap[d.status];
                  const StatusIcon = st.icon;
                  return (
                    <div
                      key={d.id}
                      className="bg-white/70 backdrop-blur rounded-xl p-4 border border-slate-200/60 hover:shadow-md transition-all"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Bug className="w-4 h-4 text-ginseng-500" />
                          <span className="font-medium text-slate-800">{d.diseaseType}</span>
                        </div>
                        <span className={cn('px-2 py-0.5 text-xs rounded-full border font-medium', sev.color)}>
                          {d.severity}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{getSiteNameById(d.siteId)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">
                          影响 {d.areaAffected} 亩 · {d.foundDate}
                        </span>
                        <span className={cn('flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', st.bg, st.color)}>
                          <StatusIcon className="w-3 h-3" />
                          {d.status}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/60 shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <ListTodo className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-800">待办事项</h3>
                <p className="text-xs text-slate-500">需要处理的任务列表</p>
              </div>
            </div>
            <button className="text-xs text-forest-600 hover:text-forest-700 font-medium flex items-center gap-0.5">
              查看全部 <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {todoItems.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-sm">
                <CheckCircle className="w-10 h-10 mx-auto mb-2 text-forest-400" />
                <p>暂无待办事项</p>
              </div>
            ) : (
              todoItems.map((t) => {
                const p = priorityMap[t.priority];
                return (
                  <div key={t.id} className="px-6 py-3.5 flex items-center gap-4 hover:bg-slate-50/50 transition-colors">
                    <div className={cn('w-2 h-2 rounded-full flex-shrink-0', p.dot)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{t.title}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-slate-400">{t.date}</span>
                        <span className={cn(
                          'px-1.5 py-0.5 text-xs rounded',
                          t.type === '销售' && 'bg-forest-50 text-forest-600',
                          t.type === '病害' && 'bg-ginseng-50 text-ginseng-600',
                          t.type === '加工' && 'bg-earth-50 text-earth-600'
                        )}>
                          {t.type}
                        </span>
                      </div>
                    </div>
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded font-medium',
                      t.priority === 'high' && 'bg-ginseng-100 text-ginseng-700',
                      t.priority === 'medium' && 'bg-amber-100 text-amber-700',
                      t.priority === 'low' && 'bg-forest-100 text-forest-700'
                    )}>
                      {p.label}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/60 shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-forest-500/10 flex items-center justify-center">
                <Clock className="w-4 h-4 text-forest-600" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-800">最近活动</h3>
                <p className="text-xs text-slate-500">近期操作记录</p>
              </div>
            </div>
            <button className="text-xs text-forest-600 hover:text-forest-700 font-medium flex items-center gap-0.5">
              查看全部 <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="p-6">
            <div className="relative">
              <div className="absolute left-[15px] top-2 bottom-2 w-px bg-slate-200" />
              <div className="space-y-5">
                {recentActivities.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-sm relative z-10">
                    <User className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p>暂无活动记录</p>
                  </div>
                ) : (
                  recentActivities.map((a) => {
                    const Icon = a.icon;
                    return (
                      <div key={a.id} className="relative flex gap-4 pl-2">
                        <div className={cn(
                          'relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow-sm',
                          a.color
                        )}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 pt-0.5">
                          <p className="text-sm text-slate-700 leading-relaxed">{a.text}</p>
                          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {a.time}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
