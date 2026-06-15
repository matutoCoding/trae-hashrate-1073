import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts';
import {
  Flame, Sun, Scissors, Calendar, Thermometer, Droplets,
  User, CheckCircle, Clock, Leaf, Cylinder, Flower2, Box,
  Plus, X
} from 'lucide-react';
import { useGinsengStore } from '@/store';
import { cn } from '@/lib/utils';
import type { ProcessingRecord, SortingRecord, PartType, ProcessType } from '@/types';

const partTypeConfig: Record<PartType, { icon: typeof Leaf; color: string; bg: string; label: string }> = {
  '参须': { icon: Leaf, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200', label: '参须' },
  '芦头': { icon: Flower2, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', label: '芦头' },
  '主根': { icon: Cylinder, color: 'text-earth-600', bg: 'bg-earth-50 border-earth-200', label: '主根' },
  '全参': { icon: Box, color: 'text-ginseng-600', bg: 'bg-ginseng-50 border-ginseng-200', label: '全参' },
  '侧根': { icon: Scissors, color: 'text-sky-600', bg: 'bg-sky-50 border-sky-200', label: '侧根' },
};

const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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

function ProcessingCard({ record, onComplete }: { record: ProcessingRecord; onComplete: (id: string) => void }) {
  const progress = processProgress(record);
  const isRed = record.processType === '红参蒸制烘干';
  const isDone = record.status === '已完成';
  const isInProgress = record.status === '进行中';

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

      <div className="mb-4">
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

      {isInProgress && (
        <button
          onClick={() => onComplete(record.id)}
          className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-1.5"
        >
          <CheckCircle size={15} />
          标记完成
        </button>
      )}
    </div>
  );
}

interface ProcessingFormData {
  gradingId: string;
  processType: ProcessType;
  startDate: string;
  temperature: string;
  humidity: string;
  operator: string;
}

interface ProcessingFormErrors {
  gradingId?: string;
  processType?: string;
  startDate?: string;
  temperature?: string;
  operator?: string;
}

interface SortingFormData {
  processingId: string;
  partType: PartType;
  weightKg: string;
  qualityGrade: string;
  sortingDate: string;
  sorter: string;
  notes: string;
}

interface SortingFormErrors {
  processingId?: string;
  partType?: string;
  weightKg?: string;
  sorter?: string;
}

const initialProcessingForm: ProcessingFormData = {
  gradingId: '',
  processType: '红参蒸制烘干',
  startDate: getTodayString(),
  temperature: '',
  humidity: '',
  operator: '',
};

const initialSortingForm: SortingFormData = {
  processingId: '',
  partType: '参须',
  weightKg: '',
  qualityGrade: '',
  sortingDate: getTodayString(),
  sorter: '',
  notes: '',
};

export default function Processing() {
  const {
    processingRecords,
    sortingRecords,
    gradingRecords,
    addProcessing,
    updateProcessing,
    addSorting,
  } = useGinsengStore();

  const [activeTab, setActiveTab] = useState<'red' | 'sun' | 'sort'>('red');
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  const [showSortingModal, setShowSortingModal] = useState(false);
  const [processingForm, setProcessingForm] = useState<ProcessingFormData>(initialProcessingForm);
  const [processingErrors, setProcessingErrors] = useState<ProcessingFormErrors>({});
  const [sortingForm, setSortingForm] = useState<SortingFormData>(initialSortingForm);
  const [sortingErrors, setSortingErrors] = useState<SortingFormErrors>({});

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

  const generateProcessingId = () => {
    const maxId = processingRecords.reduce((max, r) => {
      const num = parseInt(r.id.replace('PC', ''), 10);
      return num > max ? num : max;
    }, 0);
    return `PC${String(maxId + 1).padStart(3, '0')}`;
  };

  const generateSortingId = () => {
    const maxId = sortingRecords.reduce((max, s) => {
      const num = parseInt(s.id.replace('SR', ''), 10);
      return num > max ? num : max;
    }, 0);
    return `SR${String(maxId + 1).padStart(3, '0')}`;
  };

  const getGradingLabel = (gradingId: string) => {
    const g = gradingRecords.find(gr => gr.id === gradingId);
    if (!g) return gradingId;
    return `${g.id} - ${g.grade}参`;
  };

  const getProcessingLabel = (processingId: string) => {
    const p = processingRecords.find(pr => pr.id === processingId);
    if (!p) return processingId;
    return `${p.id} - ${p.processType}`;
  };

  const validateProcessingForm = (): boolean => {
    const errors: ProcessingFormErrors = {};
    if (!processingForm.gradingId) errors.gradingId = '请选择分级记录';
    if (!processingForm.processType) errors.processType = '请选择加工类型';
    if (!processingForm.startDate) errors.startDate = '请选择开始日期';
    if (!processingForm.temperature || parseFloat(processingForm.temperature) <= 0) {
      errors.temperature = '请输入有效的温度';
    }
    if (!processingForm.operator.trim()) errors.operator = '请输入操作员姓名';
    setProcessingErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateSortingForm = (): boolean => {
    const errors: SortingFormErrors = {};
    if (!sortingForm.processingId) errors.processingId = '请选择加工批次';
    if (!sortingForm.partType) errors.partType = '请选择部位类型';
    if (!sortingForm.weightKg || parseFloat(sortingForm.weightKg) <= 0) {
      errors.weightKg = '请输入有效的重量';
    }
    if (!sortingForm.sorter.trim()) errors.sorter = '请输入分拣员姓名';
    setSortingErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddProcessing = () => {
    if (!validateProcessingForm()) return;

    const newRecord: ProcessingRecord = {
      id: generateProcessingId(),
      gradingId: processingForm.gradingId,
      processType: processingForm.processType,
      startDate: processingForm.startDate,
      temperature: parseFloat(processingForm.temperature),
      humidity: parseFloat(processingForm.humidity) || 0,
      status: '进行中',
      operator: processingForm.operator.trim(),
    };

    addProcessing(newRecord);
    setShowProcessingModal(false);
    setProcessingForm(initialProcessingForm);
    setProcessingErrors({});
  };

  const handleAddSorting = () => {
    if (!validateSortingForm()) return;

    const newRecord: SortingRecord = {
      id: generateSortingId(),
      processingId: sortingForm.processingId,
      sortingDate: sortingForm.sortingDate,
      partType: sortingForm.partType,
      weightKg: parseFloat(sortingForm.weightKg),
      qualityGrade: sortingForm.qualityGrade.trim(),
      sorter: sortingForm.sorter.trim(),
      notes: sortingForm.notes.trim() || undefined,
    };

    addSorting(newRecord);
    setShowSortingModal(false);
    setSortingForm(initialSortingForm);
    setSortingErrors({});
  };

  const handleCompleteProcessing = (id: string) => {
    updateProcessing(id, {
      status: '已完成',
      endDate: getTodayString(),
    });
  };

  const openProcessingModal = (type: ProcessType) => {
    setProcessingForm({
      ...initialProcessingForm,
      processType: type,
    });
    setProcessingErrors({});
    setShowProcessingModal(true);
  };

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
              <div>
                <div className="flex justify-end mb-4">
                  <button
                    onClick={() => openProcessingModal('红参蒸制烘干')}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-ginseng-500 to-ginseng-600 hover:from-ginseng-600 hover:to-ginseng-700 shadow-md transition-all active:scale-[0.98]"
                  >
                    <Plus size={16} />
                    新增加工批次
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {redRecords.map(r => (
                    <ProcessingCard key={r.id} record={r} onComplete={handleCompleteProcessing} />
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'sun' && (
              <div>
                <div className="flex justify-end mb-4">
                  <button
                    onClick={() => openProcessingModal('生晒参摊晾')}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-md transition-all active:scale-[0.98]"
                  >
                    <Plus size={16} />
                    新增加工批次
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sunRecords.map(r => (
                    <ProcessingCard key={r.id} record={r} onComplete={handleCompleteProcessing} />
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'sort' && (
              <div>
                <div className="flex justify-end mb-4">
                  <button
                    onClick={() => {
                      setSortingForm(initialSortingForm);
                      setSortingErrors({});
                      setShowSortingModal(true);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-md transition-all active:scale-[0.98]"
                  >
                    <Plus size={16} />
                    新增分拣记录
                  </button>
                </div>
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

      {showProcessingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-5 bg-gradient-to-r from-earth-600 to-amber-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">新增加工批次</h3>
                  <p className="text-xs text-white/80">填写加工批次信息</p>
                </div>
              </div>
              <button
                onClick={() => setShowProcessingModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-earth-700 mb-1.5">
                  关联分级记录 <span className="text-ginseng-600">*</span>
                </label>
                <select
                  value={processingForm.gradingId}
                  onChange={e => setProcessingForm({ ...processingForm, gradingId: e.target.value })}
                  className={cn(
                    'w-full px-4 py-2.5 rounded-lg border bg-white text-earth-800 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all',
                    processingErrors.gradingId ? 'border-ginseng-400' : 'border-earth-200'
                  )}
                >
                  <option value="">-- 请选择分级记录 --</option>
                  {gradingRecords.map(g => (
                    <option key={g.id} value={g.id}>{getGradingLabel(g.id)}</option>
                  ))}
                </select>
                {processingErrors.gradingId && (
                  <p className="mt-1 text-xs text-ginseng-600">{processingErrors.gradingId}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-earth-700 mb-1.5">
                  加工类型 <span className="text-ginseng-600">*</span>
                </label>
                <select
                  value={processingForm.processType}
                  onChange={e => setProcessingForm({ ...processingForm, processType: e.target.value as ProcessType })}
                  className={cn(
                    'w-full px-4 py-2.5 rounded-lg border bg-white text-earth-800 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all',
                    processingErrors.processType ? 'border-ginseng-400' : 'border-earth-200'
                  )}
                >
                  <option value="红参蒸制烘干">红参蒸制烘干</option>
                  <option value="生晒参摊晾">生晒参摊晾</option>
                </select>
                {processingErrors.processType && (
                  <p className="mt-1 text-xs text-ginseng-600">{processingErrors.processType}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-earth-700 mb-1.5">
                  开始日期 <span className="text-ginseng-600">*</span>
                </label>
                <input
                  type="date"
                  value={processingForm.startDate}
                  onChange={e => setProcessingForm({ ...processingForm, startDate: e.target.value })}
                  className={cn(
                    'w-full px-4 py-2.5 rounded-lg border bg-white text-earth-800 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all',
                    processingErrors.startDate ? 'border-ginseng-400' : 'border-earth-200'
                  )}
                />
                {processingErrors.startDate && (
                  <p className="mt-1 text-xs text-ginseng-600">{processingErrors.startDate}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1.5">
                    温度 (℃) <span className="text-ginseng-600">*</span>
                  </label>
                  <input
                    type="number"
                    value={processingForm.temperature}
                    onChange={e => setProcessingForm({ ...processingForm, temperature: e.target.value })}
                    placeholder="请输入温度"
                    step="0.1"
                    className={cn(
                      'w-full px-4 py-2.5 rounded-lg border bg-white text-earth-800 placeholder:text-earth-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all',
                      processingErrors.temperature ? 'border-ginseng-400' : 'border-earth-200'
                    )}
                  />
                  {processingErrors.temperature && (
                    <p className="mt-1 text-xs text-ginseng-600">{processingErrors.temperature}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1.5">
                    湿度 (%)
                  </label>
                  <input
                    type="number"
                    value={processingForm.humidity}
                    onChange={e => setProcessingForm({ ...processingForm, humidity: e.target.value })}
                    placeholder="请输入湿度"
                    step="1"
                    className="w-full px-4 py-2.5 rounded-lg border border-earth-200 bg-white text-earth-800 placeholder:text-earth-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-earth-700 mb-1.5">
                  操作员 <span className="text-ginseng-600">*</span>
                </label>
                <input
                  type="text"
                  value={processingForm.operator}
                  onChange={e => setProcessingForm({ ...processingForm, operator: e.target.value })}
                  placeholder="请输入操作员姓名"
                  className={cn(
                    'w-full px-4 py-2.5 rounded-lg border bg-white text-earth-800 placeholder:text-earth-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all',
                    processingErrors.operator ? 'border-ginseng-400' : 'border-earth-200'
                  )}
                />
                {processingErrors.operator && (
                  <p className="mt-1 text-xs text-ginseng-600">{processingErrors.operator}</p>
                )}
              </div>
            </div>
            <div className="px-6 py-4 bg-earth-50/50 flex items-center justify-end gap-3 border-t border-earth-100">
              <button
                onClick={() => setShowProcessingModal(false)}
                className="px-5 py-2.5 rounded-lg border border-earth-200 text-earth-700 hover:bg-white font-medium transition-all"
              >
                取消
              </button>
              <button
                onClick={handleAddProcessing}
                className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-earth-600 to-amber-600 text-white shadow-md hover:shadow-lg font-medium transition-all active:scale-[0.98]"
              >
                确认提交
              </button>
            </div>
          </div>
        </div>
      )}

      {showSortingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Scissors className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">新增分拣记录</h3>
                  <p className="text-xs text-white/80">填写分拣信息</p>
                </div>
              </div>
              <button
                onClick={() => setShowSortingModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-earth-700 mb-1.5">
                  关联加工批次 <span className="text-ginseng-600">*</span>
                </label>
                <select
                  value={sortingForm.processingId}
                  onChange={e => setSortingForm({ ...sortingForm, processingId: e.target.value })}
                  className={cn(
                    'w-full px-4 py-2.5 rounded-lg border bg-white text-earth-800 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all',
                    sortingErrors.processingId ? 'border-ginseng-400' : 'border-earth-200'
                  )}
                >
                  <option value="">-- 请选择加工批次 --</option>
                  {processingRecords.map(p => (
                    <option key={p.id} value={p.id}>{getProcessingLabel(p.id)}</option>
                  ))}
                </select>
                {sortingErrors.processingId && (
                  <p className="mt-1 text-xs text-ginseng-600">{sortingErrors.processingId}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-earth-700 mb-1.5">
                  部位类型 <span className="text-ginseng-600">*</span>
                </label>
                <select
                  value={sortingForm.partType}
                  onChange={e => setSortingForm({ ...sortingForm, partType: e.target.value as PartType })}
                  className={cn(
                    'w-full px-4 py-2.5 rounded-lg border bg-white text-earth-800 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all',
                    sortingErrors.partType ? 'border-ginseng-400' : 'border-earth-200'
                  )}
                >
                  <option value="参须">参须</option>
                  <option value="芦头">芦头</option>
                  <option value="主根">主根</option>
                  <option value="全参">全参</option>
                  <option value="侧根">侧根</option>
                </select>
                {sortingErrors.partType && (
                  <p className="mt-1 text-xs text-ginseng-600">{sortingErrors.partType}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1.5">
                    重量 (kg) <span className="text-ginseng-600">*</span>
                  </label>
                  <input
                    type="number"
                    value={sortingForm.weightKg}
                    onChange={e => setSortingForm({ ...sortingForm, weightKg: e.target.value })}
                    placeholder="请输入重量"
                    step="0.1"
                    className={cn(
                      'w-full px-4 py-2.5 rounded-lg border bg-white text-earth-800 placeholder:text-earth-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all',
                      sortingErrors.weightKg ? 'border-ginseng-400' : 'border-earth-200'
                    )}
                  />
                  {sortingErrors.weightKg && (
                    <p className="mt-1 text-xs text-ginseng-600">{sortingErrors.weightKg}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1.5">
                    品质等级
                  </label>
                  <input
                    type="text"
                    value={sortingForm.qualityGrade}
                    onChange={e => setSortingForm({ ...sortingForm, qualityGrade: e.target.value })}
                    placeholder="如：特级红参"
                    className="w-full px-4 py-2.5 rounded-lg border border-earth-200 bg-white text-earth-800 placeholder:text-earth-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1.5">
                    分拣日期
                  </label>
                  <input
                    type="date"
                    value={sortingForm.sortingDate}
                    onChange={e => setSortingForm({ ...sortingForm, sortingDate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-earth-200 bg-white text-earth-800 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1.5">
                    分拣员 <span className="text-ginseng-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={sortingForm.sorter}
                    onChange={e => setSortingForm({ ...sortingForm, sorter: e.target.value })}
                    placeholder="请输入分拣员姓名"
                    className={cn(
                      'w-full px-4 py-2.5 rounded-lg border bg-white text-earth-800 placeholder:text-earth-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all',
                      sortingErrors.sorter ? 'border-ginseng-400' : 'border-earth-200'
                    )}
                  />
                  {sortingErrors.sorter && (
                    <p className="mt-1 text-xs text-ginseng-600">{sortingErrors.sorter}</p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-earth-700 mb-1.5">
                  备注
                </label>
                <textarea
                  rows={3}
                  value={sortingForm.notes}
                  onChange={e => setSortingForm({ ...sortingForm, notes: e.target.value })}
                  placeholder="请输入备注信息"
                  className="w-full px-4 py-2.5 rounded-lg border border-earth-200 bg-white text-earth-800 placeholder:text-earth-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all resize-none"
                />
              </div>
            </div>
            <div className="px-6 py-4 bg-emerald-50/30 flex items-center justify-end gap-3 border-t border-earth-100">
              <button
                onClick={() => setShowSortingModal(false)}
                className="px-5 py-2.5 rounded-lg border border-earth-200 text-earth-700 hover:bg-white font-medium transition-all"
              >
                取消
              </button>
              <button
                onClick={handleAddSorting}
                className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md hover:shadow-lg font-medium transition-all active:scale-[0.98]"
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
