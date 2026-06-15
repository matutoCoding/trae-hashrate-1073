import { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Plus, Sun, CloudSun, Umbrella, ClipboardList } from 'lucide-react';
import { useGinsengStore } from '@/store';

export default function Shading() {
  const { shadingConfigs, getSiteNameById, addShading, sites } = useGinsengStore();
  const [lightValue, setLightValue] = useState(35);
  const [selectedSiteId, setSelectedSiteId] = useState(sites[0]?.id || '');
  const [netType, setNetType] = useState('黑色遮阳网(4针)');
  const [height, setHeight] = useState(1.8);
  const [notes, setNotes] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const sortedConfigs = useMemo(() => {
    return [...shadingConfigs].sort((a, b) => b.configDate.localeCompare(a.configDate));
  }, [shadingConfigs]);

  const trendData = useMemo(() => {
    const grouped = new Map<string, Map<string, number>>();
    shadingConfigs.forEach(cfg => {
      const siteName = getSiteNameById(cfg.siteId);
      if (!grouped.has(cfg.configDate)) {
        grouped.set(cfg.configDate, new Map());
      }
      grouped.get(cfg.configDate)!.set(siteName, cfg.lightTransmission);
    });

    const allSites = new Set(shadingConfigs.map(cfg => getSiteNameById(cfg.siteId)));
    const dates = Array.from(grouped.keys()).sort();

    return dates.map(date => {
      const entry: Record<string, string | number> = { date };
      allSites.forEach(site => {
        entry[site] = grouped.get(date)?.get(site) ?? null;
      });
      return entry;
    });
  }, [shadingConfigs, getSiteNameById]);

  const siteColors = ['#0ea5e9', '#14b8a6', '#22c55e', '#84cc16', '#f59e0b'];
  const uniqueSiteNames = useMemo(() => {
    const set = new Set(shadingConfigs.map(cfg => getSiteNameById(cfg.siteId)));
    return Array.from(set);
  }, [shadingConfigs, getSiteNameById]);

  const handleAddConfig = () => {
    if (!selectedSiteId) return;
    const today = new Date().toISOString().slice(0, 10);
    addShading({
      id: `SH${Date.now()}`,
      siteId: selectedSiteId,
      configDate: today,
      lightTransmission: lightValue,
      netType,
      heightM: height,
      notes: notes || undefined,
    });
    setShowAddModal(false);
    setNotes('');
  };

  const previewColor = `hsl(${210 - (lightValue - 25) * 2}, ${60 + lightValue}%, ${30 + lightValue * 0.6}%)`;

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-sky-50 via-teal-50 to-emerald-50 min-h-screen">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center shadow-lg">
            <CloudSun className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">参棚透光度调节</h1>
            <p className="text-sm text-slate-500 mt-0.5">管理参棚遮阳设施，优化光照环境</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 text-white rounded-xl font-medium shadow-md hover:shadow-lg hover:from-amber-500 hover:to-amber-600 transition-all"
        >
          <Plus className="w-4 h-4" />
          新增配置记录
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-card p-6 border border-sky-100">
          <div className="flex items-center gap-2 mb-6">
            <Sun className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-semibold text-slate-800">透光度调节面板</h2>
          </div>

          <div className="text-center mb-6">
            <div
              className="inline-flex items-center justify-center w-32 h-32 rounded-full shadow-inner mb-3 transition-all duration-300"
              style={{
                background: `linear-gradient(135deg, ${previewColor}dd, ${previewColor}88)`,
              }}
            >
              <div className="w-24 h-24 rounded-full bg-white/90 flex items-center justify-center backdrop-blur">
                <span className="text-4xl font-bold" style={{ color: previewColor }}>
                  {lightValue}%
                </span>
              </div>
            </div>
            <p className="text-sm text-slate-500">当前透光度设置</p>
          </div>

          <div className="mb-6">
            <div className="flex justify-between text-xs text-slate-500 mb-2">
              <span>25%（强遮阴）</span>
              <span>50%（弱遮阴）</span>
            </div>
            <input
              type="range"
              min={25}
              max={50}
              value={lightValue}
              onChange={(e) => setLightValue(Number(e.target.value))}
              className="w-full h-3 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #0369a1 0%, #0891b2 30%, #14b8a6 60%, #84cc16 100%)`,
              }}
            />
            <div className="flex justify-between text-xs mt-1 font-mono text-slate-600">
              <span>25</span><span>30</span><span>35</span><span>40</span><span>45</span><span>50</span>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">实时预览效果</p>
            <div className="h-8 rounded-lg overflow-hidden flex">
              {Array.from({ length: 50 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 transition-all duration-200"
                  style={{
                    backgroundColor: i < lightValue
                      ? `rgba(251, 191, 36, ${0.15 + (i / 50) * 0.7})`
                      : `rgba(100, 116, 139, ${0.3 + ((50 - i) / 50) * 0.4})`,
                  }}
                />
              ))}
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>☀️ 光照透过区域 ({lightValue}%)</span>
              <span>⛱️ 遮阴区域 ({50 - lightValue}%)</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 rounded-xl bg-sky-50 border border-sky-100">
              <Umbrella className="w-5 h-5 mx-auto text-sky-600 mb-1" />
              <p className="text-xs text-slate-500">夏季推荐</p>
              <p className="font-bold text-sky-700">25-30%</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-teal-50 border border-teal-100">
              <CloudSun className="w-5 h-5 mx-auto text-teal-600 mb-1" />
              <p className="text-xs text-slate-500">春秋季</p>
              <p className="font-bold text-teal-700">30-40%</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-emerald-50 border border-emerald-100">
              <Sun className="w-5 h-5 mx-auto text-emerald-600 mb-1" />
              <p className="text-xs text-slate-500">晚秋期</p>
              <p className="font-bold text-emerald-700">40-50%</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl shadow-card p-6 border border-teal-100">
          <div className="flex items-center gap-2 mb-6">
            <ClipboardList className="w-5 h-5 text-teal-600" />
            <h2 className="text-lg font-semibold text-slate-800">遮阴配置历史记录</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gradient-to-r from-sky-50 to-teal-50">
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 rounded-l-lg">参地名称</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">配置日期</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">透光度</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">遮阳网类型</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">高度</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 rounded-r-lg">备注</th>
                </tr>
              </thead>
              <tbody>
                {sortedConfigs.map((cfg, idx) => (
                  <tr
                    key={cfg.id}
                    className={`border-b border-slate-50 hover:bg-sky-50/40 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}
                  >
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {getSiteNameById(cfg.siteId)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 font-mono text-xs">{cfg.configDate}</td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold"
                        style={{
                          backgroundColor: `hsl(${210 - (cfg.lightTransmission - 25) * 2}, 70%, 92%)`,
                          color: `hsl(${210 - (cfg.lightTransmission - 25) * 2}, 70%, 30%)`,
                        }}
                      >
                        {cfg.lightTransmission}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{cfg.netType}</td>
                    <td className="px-4 py-3 text-slate-600">{cfg.heightM}m</td>
                    <td className="px-4 py-3 text-slate-500 text-xs max-w-[180px] truncate">
                      {cfg.notes || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card p-6 border border-emerald-100">
        <div className="flex items-center gap-2 mb-6">
          <svg className="w-5 h-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 3v18h18" />
            <path d="M18 9l-5 5-4-4-4 4" />
          </svg>
          <h2 className="text-lg font-semibold text-slate-800">各参地透光度趋势变化</h2>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={{ stroke: '#cbd5e1' }}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis
                domain={[20, 55]}
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={{ stroke: '#cbd5e1' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                }}
                formatter={(value: number) => [`${value}%`, '透光度']}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              {uniqueSiteNames.map((name, i) => (
                <Line
                  key={name}
                  type="monotone"
                  dataKey={name}
                  stroke={siteColors[i % siteColors.length]}
                  strokeWidth={2.5}
                  dot={{ r: 4, strokeWidth: 2, fill: 'white' }}
                  activeDot={{ r: 6 }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-sky-500 to-teal-500 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">新增遮阴配置记录</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-white/80 hover:text-white text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">选择参地</label>
                <select
                  value={selectedSiteId}
                  onChange={(e) => setSelectedSiteId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none transition-all"
                >
                  {sites.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  透光度设置：<span className="text-amber-600 font-bold">{lightValue}%</span>
                </label>
                <input
                  type="range"
                  min={25}
                  max={50}
                  value={lightValue}
                  onChange={(e) => setLightValue(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #0369a1 0%, #0891b2 30%, #14b8a6 60%, #84cc16 100%)`,
                  }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">遮阳网类型</label>
                <select
                  value={netType}
                  onChange={(e) => setNetType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none transition-all"
                >
                  <option>黑色遮阳网(4针)</option>
                  <option>黑色遮阳网(6针)</option>
                  <option>黑色遮阳网(8针)</option>
                  <option>银灰色遮阳网</option>
                  <option>蓝白遮阳网</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  棚架高度：<span className="text-teal-600 font-bold">{height}m</span>
                </label>
                <input
                  type="range"
                  min={1.2}
                  max={2.5}
                  step={0.1}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>1.2m</span><span>2.5m</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">备注说明</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="填写配置说明..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none transition-all resize-none"
                />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 flex justify-end gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-5 py-2 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-white transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAddConfig}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-white font-medium shadow-md hover:shadow-lg transition-all"
              >
                确认保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
