import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LabelList, Cell
} from 'recharts';
import {
  Sprout, Package, Calendar, MapPin, Plus, Leaf as SeedlingIcon,
  TrendingUp, Clock, Leaf, Droplets
} from 'lucide-react';
import { useGinsengStore } from '@/store';
import { cn } from '@/lib/utils';
import type { SowingRecord } from '@/types';

const GERMINATION_METHODS = ['室外催芽法', '恒温催芽法', '变温催芽法', '沙藏催芽法'];

const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

interface FormData {
  siteId: string;
  seedBatchId: string;
  sowingDate: string;
  germinationMethod: string;
  spacingCm: string;
  seedAmountKg: string;
  germinationRate: string;
  notes: string;
}

interface FormErrors {
  siteId?: string;
  seedBatchId?: string;
  sowingDate?: string;
  spacingCm?: string;
  seedAmountKg?: string;
}

const initialFormData: FormData = {
  siteId: '',
  seedBatchId: '',
  sowingDate: getTodayString(),
  germinationMethod: GERMINATION_METHODS[0],
  spacingCm: '',
  seedAmountKg: '',
  germinationRate: '',
  notes: '',
};

export default function Sowing() {
  const { sites, seedBatches, sowingRecords, getSiteNameById, addSowing } = useGinsengStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const getBatchInfo = (batchId: string) => {
    return seedBatches.find(b => b.id === batchId);
  };

  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!formData.siteId) {
      errors.siteId = '请选择参地';
    }
    if (!formData.seedBatchId) {
      errors.seedBatchId = '请选择种子批次';
    }
    if (!formData.sowingDate) {
      errors.sowingDate = '请选择播种日期';
    }
    if (!formData.spacingCm || parseFloat(formData.spacingCm) <= 0) {
      errors.spacingCm = '请输入有效的株距';
    }
    if (!formData.seedAmountKg || parseFloat(formData.seedAmountKg) <= 0) {
      errors.seedAmountKg = '请输入有效的用种量';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const generateNextId = (): string => {
    const maxNum = sowingRecords.reduce((max, record) => {
      const numStr = record.id.replace('SW', '');
      const num = parseInt(numStr, 10);
      return isNaN(num) ? max : Math.max(max, num);
    }, 0);
    const nextNum = maxNum + 1;
    return `SW${String(nextNum).padStart(3, '0')}`;
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formErrors[field as keyof FormErrors]) {
      setFormErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    const newRecord: SowingRecord = {
      id: generateNextId(),
      siteId: formData.siteId,
      seedBatchId: formData.seedBatchId,
      sowingDate: formData.sowingDate,
      germinationMethod: formData.germinationMethod,
      spacingCm: parseFloat(formData.spacingCm),
      seedAmountKg: parseFloat(formData.seedAmountKg),
      germinationRate: formData.germinationRate ? parseFloat(formData.germinationRate) : 0,
      notes: formData.notes || undefined,
    };

    addSowing(newRecord);
    setShowAddModal(false);
    setFormData(initialFormData);
    setFormErrors({});
  };

  const handleOpenModal = () => {
    setFormData(initialFormData);
    setFormErrors({});
    setShowAddModal(true);
  };

  const chartData = useMemo(() => {
    return [...sowingRecords]
      .sort((a, b) => a.sowingDate.localeCompare(b.sowingDate))
      .map(record => {
        const siteName = getSiteNameById(record.siteId);
        const batch = seedBatches.find(b => b.id === record.seedBatchId);
        return {
          name: `${siteName.slice(0, 4)}`,
          fullName: siteName,
          date: record.sowingDate,
          batch: batch?.batchNo || '',
          出苗率: record.germinationRate,
        };
      });
  }, [sowingRecords, seedBatches, getSiteNameById]);

  const timelineRecords = useMemo(() => {
    return [...sowingRecords].sort((a, b) => b.sowingDate.localeCompare(a.sowingDate));
  }, [sowingRecords]);

  const barColors = ['#549341', '#3f7632', '#71ae5a', '#93c67b', '#325d2a', '#bbddaa'];

  const getGerminationRateColor = (rate: number) => {
    if (rate >= 85) return 'text-forest-600 bg-forest-50';
    if (rate >= 75) return 'text-amber-600 bg-amber-50';
    return 'text-ginseng-600 bg-ginseng-50';
  };

  return (
    <div className="min-h-screen bg-forest-50/30">
      <div className="p-6 max-w-[1400px] mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-forest-gradient flex items-center justify-center shadow-lg">
                <Sprout className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-forest-900 font-serif">播种育苗</h1>
                <p className="text-sm text-forest-600">参籽催芽点播 · 种苗繁育管理</p>
              </div>
            </div>
          </div>
          <button
            onClick={handleOpenModal}
            className="flex items-center gap-2 px-5 py-2.5 bg-forest-gradient text-white rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 font-medium"
          >
            <Plus className="w-4 h-4" />
            新增点播记录
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 shadow-card border border-forest-100">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-forest-100 flex items-center justify-center">
                <Package className="w-5 h-5 text-forest-600" />
              </div>
              <span className="text-xs text-forest-500 bg-forest-50 px-2 py-1 rounded-full">批次总数</span>
            </div>
            <div className="text-3xl font-bold text-forest-800">{seedBatches.length}</div>
            <div className="text-sm text-forest-500 mt-1">个种子批次</div>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-card border border-forest-100">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-earth-100 flex items-center justify-center">
                <SeedlingIcon className="w-5 h-5 text-earth-600" />
              </div>
              <span className="text-xs text-earth-600 bg-earth-50 px-2 py-1 rounded-full">点播记录</span>
            </div>
            <div className="text-3xl font-bold text-earth-700">{sowingRecords.length}</div>
            <div className="text-sm text-earth-500 mt-1">次播种作业</div>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-card border border-forest-100">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Droplets className="w-5 h-5 text-amber-600" />
              </div>
              <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full">总用种量</span>
            </div>
            <div className="text-3xl font-bold text-amber-700">
              {sowingRecords.reduce((s, r) => s + r.seedAmountKg, 0)}
            </div>
            <div className="text-sm text-amber-500 mt-1">公斤种子</div>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-card border border-forest-100">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-ginseng-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-ginseng-600" />
              </div>
              <span className="text-xs text-ginseng-600 bg-ginseng-50 px-2 py-1 rounded-full">平均出苗率</span>
            </div>
            <div className="text-3xl font-bold text-ginseng-700">
              {sowingRecords.length > 0
                ? Math.round(sowingRecords.reduce((s, r) => s + r.germinationRate, 0) / sowingRecords.length)
                : 0}%
            </div>
            <div className="text-sm text-ginseng-500 mt-1">综合出苗率</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-card border border-forest-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-forest-100 flex items-center justify-between bg-gradient-to-r from-forest-50 to-white">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-forest-500/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-forest-600" />
              </div>
              <div>
                <h2 className="font-bold text-forest-800 font-serif">种子批次管理</h2>
                <p className="text-xs text-forest-500">所有入库种子批次信息</p>
              </div>
            </div>
            <span className="text-xs text-forest-500 bg-forest-50 px-3 py-1.5 rounded-full font-medium">
              共 {seedBatches.length} 个批次
            </span>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {seedBatches.map((batch, index) => (
                <div
                  key={batch.id}
                  className="relative p-5 rounded-xl border-2 border-forest-100 bg-gradient-to-br from-white to-forest-50/30 hover:border-forest-300 hover:shadow-soft transition-all duration-300 group"
                >
                  <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-forest-100 flex items-center justify-center text-xs font-bold text-forest-600">
                    {index + 1}
                  </div>
                  <div className="flex items-center gap-2 mb-4">
                    <Leaf className="w-4 h-4 text-forest-500" />
                    <span className="text-xs font-bold text-forest-700 tracking-wide">{batch.batchNo}</span>
                  </div>
                  <h3 className="font-bold text-forest-800 text-lg mb-3 font-serif">{batch.variety}</h3>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-forest-500 flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5" /> 数量
                      </span>
                      <span className="font-semibold text-forest-700">{batch.quantityKg} kg</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-forest-500 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> 采收年份
                      </span>
                      <span className="font-semibold text-earth-600">{batch.harvestYear}年</span>
                    </div>
                    <div className="flex items-start justify-between text-sm">
                      <span className="text-forest-500 flex items-center gap-1.5 flex-shrink-0">
                        <MapPin className="w-3.5 h-3.5" /> 产地
                      </span>
                      <span className="font-semibold text-forest-700 text-right ml-2">{batch.origin}</span>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-forest-100">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-forest-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-forest-gradient rounded-full transition-all"
                          style={{ width: `${Math.min(100, batch.quantityKg * 2.5)}%` }}
                        />
                      </div>
                      <span className="text-xs text-forest-500">充足</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white rounded-2xl shadow-card border border-forest-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-forest-100 flex items-center justify-between bg-gradient-to-r from-forest-50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-earth-500/10 flex items-center justify-center">
                  <SeedlingIcon className="w-5 h-5 text-earth-600" />
                </div>
                <div>
                  <h2 className="font-bold text-forest-800 font-serif">参籽催芽点播记录</h2>
                  <p className="text-xs text-forest-500">历史播种作业明细</p>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-forest-50/60">
                    <th className="px-5 py-3.5 text-left text-xs font-bold text-forest-700 uppercase tracking-wider">参地名称</th>
                    <th className="px-5 py-3.5 text-left text-xs font-bold text-forest-700 uppercase tracking-wider">种子批次</th>
                    <th className="px-5 py-3.5 text-left text-xs font-bold text-forest-700 uppercase tracking-wider">播种日期</th>
                    <th className="px-5 py-3.5 text-left text-xs font-bold text-forest-700 uppercase tracking-wider">催芽方法</th>
                    <th className="px-5 py-3.5 text-center text-xs font-bold text-forest-700 uppercase tracking-wider">株距(cm)</th>
                    <th className="px-5 py-3.5 text-right text-xs font-bold text-forest-700 uppercase tracking-wider">用种量(kg)</th>
                    <th className="px-5 py-3.5 text-center text-xs font-bold text-forest-700 uppercase tracking-wider">出苗率</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-50">
                  {sowingRecords.map((record, index) => {
                    const batch = getBatchInfo(record.seedBatchId);
                    return (
                      <tr
                        key={record.id}
                        className={cn(
                          'hover:bg-forest-50/40 transition-colors duration-150',
                          index % 2 === 0 ? 'bg-white' : 'bg-forest-50/20'
                        )}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-forest-100 flex items-center justify-center text-sm">
                              🌲
                            </div>
                            <span className="font-medium text-forest-800">{getSiteNameById(record.siteId)}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div>
                            <div className="text-sm font-semibold text-earth-700">{batch?.batchNo || '-'}</div>
                            <div className="text-xs text-forest-500">{batch?.variety || ''}</div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-sm text-forest-700">
                            <Calendar className="w-3.5 h-3.5 text-forest-400" />
                            {record.sowingDate}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                            <Droplets className="w-3 h-3" />
                            {record.germinationMethod}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className="text-sm font-semibold text-forest-700">{record.spacingCm}</span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <span className="text-sm font-semibold text-earth-700">{record.seedAmountKg}</span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className={cn(
                            'inline-flex items-center px-3 py-1 rounded-full text-sm font-bold',
                            getGerminationRateColor(record.germinationRate)
                          )}>
                            {record.germinationRate}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-card border border-forest-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-forest-100 flex items-center justify-between bg-gradient-to-r from-forest-50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-ginseng-500/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-ginseng-600" />
                </div>
                <div>
                  <h2 className="font-bold text-forest-800 font-serif">点播时间轴</h2>
                  <p className="text-xs text-forest-500">最近播种记录倒序</p>
                </div>
              </div>
            </div>
            <div className="p-5 max-h-[500px] overflow-y-auto">
              <div className="relative">
                <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gradient-to-b from-forest-400 via-forest-300 to-forest-100 rounded-full" />
                <div className="space-y-5">
                  {timelineRecords.map((record, index) => {
                    const batch = getBatchInfo(record.seedBatchId);
                    return (
                      <div key={record.id} className="relative pl-11">
                        <div className={cn(
                          'absolute left-0 top-1 w-8 h-8 rounded-full flex items-center justify-center shadow-lg ring-4 ring-white',
                          index === 0
                            ? 'bg-forest-gradient'
                            : 'bg-forest-100 border-2 border-forest-300'
                        )}>
                          <Sprout className={cn(
                            'w-4 h-4',
                            index === 0 ? 'text-white' : 'text-forest-600'
                          )} />
                        </div>
                        <div className={cn(
                          'rounded-xl p-4 border transition-all hover:shadow-soft',
                          index === 0
                            ? 'bg-gradient-to-br from-forest-50 to-white border-forest-200'
                            : 'bg-white border-forest-100'
                        )}>
                          {index === 0 && (
                            <span className="inline-block px-2 py-0.5 text-[10px] font-bold text-white bg-forest-gradient rounded-full mb-2">
                              最新
                            </span>
                          )}
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-forest-800 text-sm">
                              {getSiteNameById(record.siteId)}
                            </span>
                            <span className="text-xs text-forest-500 bg-forest-50 px-2 py-0.5 rounded-full">
                              {record.sowingDate}
                            </span>
                          </div>
                          <div className="space-y-1.5 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-forest-500">批次：{batch?.batchNo}</span>
                              <span className={cn(
                                'px-2 py-0.5 rounded-full font-bold',
                                getGerminationRateColor(record.germinationRate)
                              )}>
                                {record.germinationRate}%
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-forest-600">
                              <span>🌱 {record.germinationMethod}</span>
                              <span>📏 {record.spacingCm}cm</span>
                              <span>⚖️ {record.seedAmountKg}kg</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-card border border-forest-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-forest-100 flex items-center justify-between bg-gradient-to-r from-forest-50 to-white">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-forest-500/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-forest-600" />
              </div>
              <div>
                <h2 className="font-bold text-forest-800 font-serif">出苗率趋势分析</h2>
                <p className="text-xs text-forest-500">各次播种出苗率对比柱状图</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-forest-500" />
                <span className="text-forest-600">出苗率 (%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-forest-200" />
                <span className="text-forest-500">目标线 80%</span>
              </div>
            </div>
          </div>
          <div className="p-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 30, right: 30, left: 10, bottom: 20 }}
                barCategoryGap="30%"
              >
                <defs>
                  <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#71ae5a" />
                    <stop offset="50%" stopColor="#549341" />
                    <stop offset="100%" stopColor="#3f7632" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#325d2a', fontSize: 12 }}
                  axisLine={{ stroke: '#bbddaa' }}
                  tickLine={{ stroke: '#bbddaa' }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#325d2a', fontSize: 12 }}
                  axisLine={{ stroke: '#bbddaa' }}
                  tickLine={{ stroke: '#bbddaa' }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #bbddaa',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px -2px rgba(45, 80, 22, 0.15)'
                  }}
                  labelStyle={{ color: '#2d5016', fontWeight: 'bold', marginBottom: '8px' }}
                  formatter={(value: number) => [`${value}%`, '出苗率']}
                  labelFormatter={(label, payload) => {
                    if (payload && payload.length > 0) {
                      const d = payload[0].payload as typeof chartData[0];
                      return `${d.fullName} · ${d.date}`;
                    }
                    return label as string;
                  }}
                />
                <Bar
                  dataKey="出苗率"
                  fill="url(#colorRate)"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={60}
                >
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                  ))}
                  <LabelList
                    dataKey="出苗率"
                    position="top"
                    fill="#2d5016"
                    fontSize={12}
                    fontWeight="bold"
                    formatter={(v: number) => `${v}%`}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-5 bg-forest-gradient text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-serif">新增点播记录</h3>
                  <p className="text-xs text-white/80">填写催芽播种信息</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">
                  选择参地 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.siteId}
                  onChange={(e) => handleInputChange('siteId', e.target.value)}
                  className={cn(
                    "w-full px-4 py-2.5 rounded-xl border bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all",
                    formErrors.siteId ? "border-red-400 focus:ring-red-400" : "border-forest-200"
                  )}
                >
                  <option value="">-- 请选择参地 --</option>
                  {sites.map(site => (
                    <option key={site.id} value={site.id}>{site.name}</option>
                  ))}
                </select>
                {formErrors.siteId && (
                  <p className="mt-1 text-xs text-red-500">{formErrors.siteId}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">
                  种子批次 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.seedBatchId}
                  onChange={(e) => handleInputChange('seedBatchId', e.target.value)}
                  className={cn(
                    "w-full px-4 py-2.5 rounded-xl border bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all",
                    formErrors.seedBatchId ? "border-red-400 focus:ring-red-400" : "border-forest-200"
                  )}
                >
                  <option value="">-- 请选择种子批次 --</option>
                  {seedBatches.map(b => (
                    <option key={b.id} value={b.id}>{b.batchNo} - {b.variety}</option>
                  ))}
                </select>
                {formErrors.seedBatchId && (
                  <p className="mt-1 text-xs text-red-500">{formErrors.seedBatchId}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">
                    播种日期 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.sowingDate}
                    onChange={(e) => handleInputChange('sowingDate', e.target.value)}
                    className={cn(
                      "w-full px-4 py-2.5 rounded-xl border bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all",
                      formErrors.sowingDate ? "border-red-400 focus:ring-red-400" : "border-forest-200"
                    )}
                  />
                  {formErrors.sowingDate && (
                    <p className="mt-1 text-xs text-red-500">{formErrors.sowingDate}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">催芽方法</label>
                  <select
                    value={formData.germinationMethod}
                    onChange={(e) => handleInputChange('germinationMethod', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
                  >
                    {GERMINATION_METHODS.map(method => (
                      <option key={method} value={method}>{method}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">
                    株距 (cm) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="10"
                    value={formData.spacingCm}
                    onChange={(e) => handleInputChange('spacingCm', e.target.value)}
                    className={cn(
                      "w-full px-4 py-2.5 rounded-xl border bg-white text-forest-800 placeholder:text-forest-300 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all",
                      formErrors.spacingCm ? "border-red-400 focus:ring-red-400" : "border-forest-200"
                    )}
                  />
                  {formErrors.spacingCm && (
                    <p className="mt-1 text-xs text-red-500">{formErrors.spacingCm}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">
                    用种量 (kg) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="8"
                    step="0.1"
                    value={formData.seedAmountKg}
                    onChange={(e) => handleInputChange('seedAmountKg', e.target.value)}
                    className={cn(
                      "w-full px-4 py-2.5 rounded-xl border bg-white text-forest-800 placeholder:text-forest-300 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all",
                      formErrors.seedAmountKg ? "border-red-400 focus:ring-red-400" : "border-forest-200"
                    )}
                  />
                  {formErrors.seedAmountKg && (
                    <p className="mt-1 text-xs text-red-500">{formErrors.seedAmountKg}</p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">出苗率 (%)</label>
                <input
                  type="number"
                  placeholder="可选，0-100"
                  min="0"
                  max="100"
                  value={formData.germinationRate}
                  onChange={(e) => handleInputChange('germinationRate', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 placeholder:text-forest-300 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">备注信息</label>
                <textarea
                  rows={3}
                  placeholder="可填写催芽温度、播种细节等..."
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 placeholder:text-forest-300 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all resize-none"
                />
              </div>
            </div>
            <div className="px-6 py-4 bg-forest-50/50 flex items-center justify-end gap-3 border-t border-forest-100">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-5 py-2.5 rounded-xl border border-forest-200 text-forest-700 hover:bg-white font-medium transition-all"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                className="px-5 py-2.5 rounded-xl bg-forest-gradient text-white shadow-lg hover:shadow-xl font-medium transition-all"
              >
                确认提交
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
