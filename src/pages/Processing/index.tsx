import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts';
import {
  Flame, Sun, Scissors, Calendar, Thermometer, Droplets,
  User, CheckCircle, Clock, Leaf, Cylinder, Flower2, Box
} from 'lucide-react';
import { useGinsengStore } from '@/store';
import { cn } from '@/lib/utils';
import type { ProcessingRecord, SortingRecord, PartType } from '@/types';

const partTypeConfig: Record<PartType, { icon: typeof Leaf; color: string; bg: string; label: string }> = {
  '参须': { icon: Leaf, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200', label: '参须' },
  '芦头': { icon: Flower2, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', label: '芦头' },
  '主根': { icon: Cylinder, color: 'text-earth-600', bg: 'bg-earth-50 border-earth-200', label: '主根' },
  '全参': { icon: Box, color: 'text-ginseng-600', bg: 'bg-ginseng-50 border-ginseng-200', label: '全参' },
  '侧根': { icon: Scissors, color: 'text-sky-600', bg: 'bg-sky-50 border-sky-200', label: '侧根' },
};

function processProgress(record: ProcessingRecord): number {
  if (record.status === '已完成') return 100;
  if (record.status === '待加工') return 0;
  const start = new Date(record.startDate).getTime();
  const now = Date.now();
  const defaultDays = record.processType === '红参蒸制烘干' ? 10 : 12;
  const end = record.endDate ? new Date(record.endDate).getTime() : start + defaultDays * 86400000;
  const total = end - start;
  if (total <= 0) return 100;
  return Math.min(95, Math.max(5, Math.round(((now - start) / total) * 100)));
}

function ProcessingCard({ record }: { record: ProcessingRecord }) {
  const progress = processProgress(record);
  const isRed = record.processType === '红参蒸制烘干';
  const isDone = record.status === '已完成';

  return (
    <div className={cn(
      'rounded-xl border p-5 shadow-card transition-all hover:shadow-soft',
      'bg-white border-earth-100'
    )}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center',
            isRed ? 'bg-ginseng-100 text-ginseng-600' : 'bg-amber-100 text-amber-600'
          )}>
            {isRed ? <Flame size={20} /> : <Sun size={20} />}
          </div>
          <div>
            <div className="font-semibold text-earth-800">批次 {record.id}</div>
            <span className={cn(
              'inline-block mt-1 px-2 py-0.5 text-xs rounded-full',
              isRed ? 'bg-ginseng-100 text-ginseng-700 border border-ginseng-200'
                    : 'bg-amber-100 text-amber-700 border border-amber-200'
            )}>
              {record.processType}
            </span>
          </div>
        </div>
        <span className={cn(
          'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium',
          isDone ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                 : 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse'
        )}>
          {isDone ? <CheckCircle size={12} /> : <Clock size={12} />}
          {record.status}
        </span>
      </div>

      <div className="space-y-2.5 text-sm mb-4">
        <div className="flex items-center gap-2 text-earth-600">
          <Calendar size={14} className="text-earth-400 shrink-0" />
          <span>
            {record.startDate}
            {record.endDate ? ` ~ ${record.endDate}` : ' ~ 进行中'}
          </span>
        </div>
        <div className="flex items-center gap-4 text-earth-600">
          <div className="flex items-center gap-1.5">
            <Thermometer size={14} className="text-ginseng-500 shrink-0" />
            <span className="font-mono">{record.temperature}°C</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Droplets size={14} className="text-sky-500 shrink-0" />
            <span className="font-mono">{record.humidity}%</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-earth-600">
          <User size={14} className="text-earth-400 shrink-0" />
          <span>{record.operator}</span>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5 text-xs">
          <span className="text-earth-500">加工进度</span>
          <span className="font-semibold text-earth-700 font-mono">{progress}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-earth-100 overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-700',
              isDone
                ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                : isRed
                  ? 'bg-gradient-to-r from-ginseng-400 to-ginseng-500'
                  : 'bg-gradient-to-r from-amber-400 to-amber-500'
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function Processing() {
  const { processingRecords, sortingRecords } = useGinsengStore();
  const [activeTab, setActiveTab] = useState<'red' | 'sun' | 'sort'>('red');

  const redRecords = processingRecords.filter(r => r.processType === '红参蒸制烘干');
  const sunRecords = processingRecords.filter(r => r.processType === '生晒参摊晾');

  const tempHumidityData = [
    { time: '08:00', 温度: 56, 湿度: 42 },
    { time: '10:00', 温度: 58, 湿度: 40 },
    { time: '12:00', 温度: 60, 湿度: 38 },
    { time: '14:00', 温度: 61, 湿度: 36 },
    { time: '16:00', 温度: 59, 湿度: 37 },
    { time: '18:00', 温度: 57, 湿度: 39 },
    { time: '20:00', 温度: 55, 湿度: 41 },
  ];

  const tabs = [
    { key: 'red', label: '红参蒸制烘干', icon: Flame, count: redRecords.length },
    { key: 'sun', label: '生晒参摊晾', icon: Sun, count: sunRecords.length },
    { key: 'sort', label: '参须芦头分拣', icon: Scissors, count: sortingRecords.length },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-white border border-earth-100 shadow-card overflow-hidden">
          <div className="border-b border-earth-100 bg-gradient-to-r from-earth-50 to-amber-50/50 px-4">
            <div className="flex gap-1">
              {tabs.map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-3.5 text-sm font-medium transition-all relative',
                      isActive
                        ? 'text-earth-800'
                        : 'text-earth-500 hover:text-earth-700'
                    )}
                  >
                    <Icon size={16} className={isActive ? 'text-amber-600' : ''} />
                    {tab.label}
                    <span className={cn(
                      'px-1.5 py-0.5 text-xs rounded-full',
                      isActive
                        ? 'bg-amber-500 text-white'
                        : 'bg-earth-100 text-earth-600'
                    )}>
                      {tab.count}
                    </span>
                    {isActive && (
                      <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-earth-500 to-amber-500 rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5">
            {activeTab === 'red' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {redRecords.map(r => <ProcessingCard key={r.id} record={r} />)}
              </div>
            )}
            {activeTab === 'sun' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sunRecords.map(r => <ProcessingCard key={r.id} record={r} />)}
              </div>
            )}
            {activeTab === 'sort' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-earth-500 border-b border-earth-100">
                      <th className="pb-3 font-medium">分拣日期</th>
                      <th className="pb-3 font-medium">部位类型</th>
                      <th className="pb-3 font-medium">重量(kg)</th>
                      <th className="pb-3 font-medium">品质等级</th>
                      <th className="pb-3 font-medium">分拣员</th>
                      <th className="pb-3 font-medium">备注</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortingRecords.map((s: SortingRecord) => {
                      const cfg = partTypeConfig[s.partType];
                      const Icon = cfg.icon;
                      return (
                        <tr key={s.id} className="border-b border-earth-50 last:border-0 hover:bg-earth-50/50">
                          <td className="py-3 text-earth-700 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <Calendar size={13} className="text-earth-400" />
                              {s.sortingDate}
                            </div>
                          </td>
                          <td className="py-3">
                            <span className={cn(
                              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium',
                              cfg.bg, cfg.color
                            )}>
                              <Icon size={13} />
                              {cfg.label}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className="font-mono font-semibold text-earth-800">
                              {s.weightKg.toFixed(1)}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs border border-amber-200">
                              {s.qualityGrade}
                            </span>
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-1.5 text-earth-700">
                              <User size={13} className="text-earth-400" />
                              {s.sorter}
                            </div>
                          </td>
                          <td className="py-3 text-earth-500 max-w-[180px] truncate">
                            {s.notes || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-white border border-earth-100 shadow-card p-5">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ginseng-500 to-amber-500 flex items-center justify-center">
              <Thermometer size={16} className="text-white" />
            </div>
            <h3 className="font-semibold text-earth-800">温湿度实时监控</h3>
          </div>
          <p className="text-xs text-earth-500 mb-4">今日车间环境数据</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tempHumidityData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1e6d7" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#854831' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#854831' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e1c9ab',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="温度"
                  stroke="#c41e3a"
                  strokeWidth={2.5}
                  dot={{ fill: '#c41e3a', r: 3 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="湿度"
                  stroke="#f4b942"
                  strokeWidth={2.5}
                  dot={{ fill: '#f4b942', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-earth-100">
            <div className="rounded-lg bg-ginseng-50 border border-ginseng-100 p-3">
              <div className="text-xs text-ginseng-600 mb-1">当前温度</div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-ginseng-700 font-mono">59</span>
                <span className="text-sm text-ginseng-600">°C</span>
              </div>
            </div>
            <div className="rounded-lg bg-amber-50 border border-amber-100 p-3">
              <div className="text-xs text-amber-600 mb-1">当前湿度</div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-amber-700 font-mono">38</span>
                <span className="text-sm text-amber-600">%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
