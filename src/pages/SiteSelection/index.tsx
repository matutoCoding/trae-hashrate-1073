import { useState, useMemo, useEffect } from 'react';
import {
  MapPin, Trees, Search, Plus, Eye, Edit2, X,
  Layers, Mountain, Droplets, TrendingUp, Leaf,
  Ruler, Thermometer, Sun, Bug, Scissors,
} from 'lucide-react';
import { useGinsengStore } from '@/store';
import type { SiteStatus, GinsengSite } from '@/types';
import { cn } from '@/lib/utils';

const STATUS_OPTIONS: SiteStatus[] = ['闲置', '育苗中', '移栽中', '遮阴管理', '待采收', '已采收'];

const SLOPE_OPTIONS = ['5°-10°', '10°-15°', '15°-20°', '20°-25°', '>25°'];

const SOIL_OPTIONS = ['暗棕壤', '棕色森林土', '灰棕壤', '白浆土', '草甸土'];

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

interface FormData {
  name: string;
  location: string;
  areaMu: string;
  slope: string;
  soilType: string;
  altitude: string;
  canopyCoverage: string;
  status: SiteStatus;
  notes: string;
}

interface FormErrors {
  name?: string;
  location?: string;
  areaMu?: string;
  altitude?: string;
  canopyCoverage?: string;
}

const emptyFormData: FormData = {
  name: '',
  location: '',
  areaMu: '',
  slope: '5°-10°',
  soilType: '暗棕壤',
  altitude: '',
  canopyCoverage: '',
  status: '闲置',
  notes: '',
};

function SiteFormModal({
  open,
  onClose,
  mode,
  initialData,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  mode: 'add' | 'edit';
  initialData?: GinsengSite;
  onSubmit: (data: FormData) => void;
}) {
  const [formData, setFormData] = useState<FormData>(emptyFormData);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (open && initialData && mode === 'edit') {
      setFormData({
        name: initialData.name,
        location: initialData.location,
        areaMu: String(initialData.areaMu),
        slope: initialData.slope,
        soilType: initialData.soilType,
        altitude: String(initialData.altitude),
        canopyCoverage: String(initialData.canopyCoverage),
        status: initialData.status,
        notes: initialData.notes || '',
      });
    } else if (open && mode === 'add') {
      setFormData(emptyFormData);
    }
    if (open) {
      setErrors({});
    }
  }, [open, mode, initialData]);

  if (!open) return null;

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = '请输入参地名称';
    if (!formData.location.trim()) newErrors.location = '请输入位置';
    if (!formData.areaMu || Number(formData.areaMu) <= 0) newErrors.areaMu = '请输入有效面积';
    if (!formData.altitude || Number(formData.altitude) < 0) newErrors.altitude = '请输入有效海拔';
    if (!formData.canopyCoverage || Number(formData.canopyCoverage) < 0 || Number(formData.canopyCoverage) > 100) {
      newErrors.canopyCoverage = '请输入0-100之间的郁闭度';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden mx-4">
        <div className="sticky top-0 bg-white border-b border-earth-100 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h3 className="text-lg font-bold text-earth-900">
              {mode === 'add' ? '新增参地' : '编辑参地'}
            </h3>
            <p className="text-sm text-earth-500 mt-0.5">
              {mode === 'add' ? '请填写参地基础信息' : '修改参地档案信息'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-earth-400 hover:text-earth-600 hover:bg-earth-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)] p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                参地名称 <span className="text-ginseng-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="请输入参地名称"
                className={cn(
                  'w-full px-3.5 py-2.5 rounded-lg border text-earth-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 transition-all',
                  errors.name
                    ? 'border-ginseng-400 focus:border-ginseng-400 focus:ring-ginseng-500/30'
                    : 'border-earth-200 focus:border-forest-400'
                )}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-ginseng-500 flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full bg-ginseng-500" />
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                位置 <span className="text-ginseng-500">*</span>
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="请输入详细位置"
                className={cn(
                  'w-full px-3.5 py-2.5 rounded-lg border text-earth-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 transition-all',
                  errors.location
                    ? 'border-ginseng-400 focus:border-ginseng-400 focus:ring-ginseng-500/30'
                    : 'border-earth-200 focus:border-forest-400'
                )}
              />
              {errors.location && (
                <p className="mt-1 text-xs text-ginseng-500 flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full bg-ginseng-500" />
                  {errors.location}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                面积(亩) <span className="text-ginseng-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={formData.areaMu}
                onChange={(e) => handleInputChange('areaMu', e.target.value)}
                placeholder="请输入面积"
                className={cn(
                  'w-full px-3.5 py-2.5 rounded-lg border text-earth-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 transition-all',
                  errors.areaMu
                    ? 'border-ginseng-400 focus:border-ginseng-400 focus:ring-ginseng-500/30'
                    : 'border-earth-200 focus:border-forest-400'
                )}
              />
              {errors.areaMu && (
                <p className="mt-1 text-xs text-ginseng-500 flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full bg-ginseng-500" />
                  {errors.areaMu}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                坡度
              </label>
              <select
                value={formData.slope}
                onChange={(e) => handleInputChange('slope', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-earth-200 bg-white text-earth-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 focus:border-forest-400 appearance-none"
              >
                {SLOPE_OPTIONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                土壤类型
              </label>
              <select
                value={formData.soilType}
                onChange={(e) => handleInputChange('soilType', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-earth-200 bg-white text-earth-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 focus:border-forest-400 appearance-none"
              >
                {SOIL_OPTIONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                海拔(m) <span className="text-ginseng-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.altitude}
                onChange={(e) => handleInputChange('altitude', e.target.value)}
                placeholder="请输入海拔"
                className={cn(
                  'w-full px-3.5 py-2.5 rounded-lg border text-earth-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 transition-all',
                  errors.altitude
                    ? 'border-ginseng-400 focus:border-ginseng-400 focus:ring-ginseng-500/30'
                    : 'border-earth-200 focus:border-forest-400'
                )}
              />
              {errors.altitude && (
                <p className="mt-1 text-xs text-ginseng-500 flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full bg-ginseng-500" />
                  {errors.altitude}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                郁闭度(%) <span className="text-ginseng-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.canopyCoverage}
                onChange={(e) => handleInputChange('canopyCoverage', e.target.value)}
                placeholder="请输入郁闭度"
                className={cn(
                  'w-full px-3.5 py-2.5 rounded-lg border text-earth-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 transition-all',
                  errors.canopyCoverage
                    ? 'border-ginseng-400 focus:border-ginseng-400 focus:ring-ginseng-500/30'
                    : 'border-earth-200 focus:border-forest-400'
                )}
              />
              {errors.canopyCoverage && (
                <p className="mt-1 text-xs text-ginseng-500 flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full bg-ginseng-500" />
                  {errors.canopyCoverage}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                状态
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value as SiteStatus)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-earth-200 bg-white text-earth-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 focus:border-forest-400 appearance-none"
              >
                {STATUS_OPTIONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                备注
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="请输入备注信息（选填）"
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-lg border border-earth-200 text-earth-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 focus:border-forest-400 resize-none"
              />
            </div>
          </div>
        </form>

        <div className="sticky bottom-0 bg-white border-t border-earth-100 px-6 py-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg border border-earth-200 text-earth-600 text-sm font-medium hover:bg-earth-50 transition-colors"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2.5 rounded-lg bg-forest-gradient text-white text-sm font-medium shadow-lg shadow-forest-600/30 hover:shadow-xl hover:shadow-forest-600/40 hover:-translate-y-0.5 transition-all active:translate-y-0"
          >
            {mode === 'add' ? '确认新增' : '保存修改'}
          </button>
        </div>
      </div>
    </div>
  );
}

type DetailTab = 'sowing' | 'transplant' | 'shading' | 'disease' | 'harvest';

const DETAIL_TABS: { key: DetailTab; label: string; icon: React.ElementType }[] = [
  { key: 'sowing', label: '播种记录', icon: Leaf },
  { key: 'transplant', label: '移栽记录', icon: Trees },
  { key: 'shading', label: '遮阴配置', icon: Sun },
  { key: 'disease', label: '病害记录', icon: Bug },
  { key: 'harvest', label: '采收记录', icon: Scissors },
];

function EmptyState({ text }: { text: string }) {
  return (
    <div className="py-12 flex flex-col items-center gap-3">
      <div className="w-14 h-14 rounded-full bg-earth-100 flex items-center justify-center">
        <Leaf className="w-7 h-7 text-earth-400" />
      </div>
      <p className="text-earth-500 text-sm">{text}</p>
    </div>
  );
}

function SiteDetailModal({
  open,
  onClose,
  site,
}: {
  open: boolean;
  onClose: () => void;
  site: GinsengSite | null;
}) {
  const [activeTab, setActiveTab] = useState<DetailTab>('sowing');
  const { getRecordsBySiteId, seedBatches } = useGinsengStore();

  if (!open || !site) return null;

  const records = getRecordsBySiteId(site.id);

  const getSeedBatchNo = (batchId: string) => {
    const batch = seedBatches.find(b => b.id === batchId);
    return batch?.batchNo || batchId;
  };

  const tabRecordCounts: Record<DetailTab, number> = {
    sowing: records.sowings.length,
    transplant: records.transplants.length,
    shading: records.shadings.length,
    disease: records.diseases.length,
    harvest: records.harvests.length,
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'sowing':
        if (records.sowings.length === 0) {
          return <EmptyState text="暂无播种记录" />;
        }
        return (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-earth-100">
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">日期</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">种子批次</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">催芽方法</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-earth-600">株距</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-earth-600">用种量</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-earth-600">出苗率</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-earth-50">
                {records.sowings.map(r => (
                  <tr key={r.id} className="hover:bg-forest-50/30">
                    <td className="px-3 py-3 text-sm text-earth-700">{r.sowingDate}</td>
                    <td className="px-3 py-3 text-sm text-earth-700 font-mono">{getSeedBatchNo(r.seedBatchId)}</td>
                    <td className="px-3 py-3 text-sm text-earth-600">{r.germinationMethod}</td>
                    <td className="px-3 py-3 text-sm text-right text-earth-700">{r.spacingCm}cm</td>
                    <td className="px-3 py-3 text-sm text-right text-earth-700">{r.seedAmountKg}kg</td>
                    <td className="px-3 py-3 text-sm text-right">
                      <span className="text-forest-600 font-medium">{r.germinationRate}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'transplant':
        if (records.transplants.length === 0) {
          return <EmptyState text="暂无移栽记录" />;
        }
        return (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-earth-100">
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">日期</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">苗龄</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-earth-600">密度</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-earth-600">总株数</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-earth-50">
                {records.transplants.map(r => (
                  <tr key={r.id} className="hover:bg-forest-50/30">
                    <td className="px-3 py-3 text-sm text-earth-700">{r.transplantDate}</td>
                    <td className="px-3 py-3 text-sm text-earth-600">{r.seedlingAge}</td>
                    <td className="px-3 py-3 text-sm text-right text-earth-700">{r.densityPerSqm}株/㎡</td>
                    <td className="px-3 py-3 text-sm text-right text-earth-700 font-medium">
                      {r.totalPlants.toLocaleString()}株
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'shading':
        if (records.shadings.length === 0) {
          return <EmptyState text="暂无遮阴配置" />;
        }
        return (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-earth-100">
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">日期</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-earth-600">透光度</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">遮阳网类型</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-earth-600">棚高</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-earth-50">
                {records.shadings.map(r => (
                  <tr key={r.id} className="hover:bg-forest-50/30">
                    <td className="px-3 py-3 text-sm text-earth-700">{r.configDate}</td>
                    <td className="px-3 py-3 text-sm text-right">
                      <span className="text-cyan-600 font-medium">{r.lightTransmission}%</span>
                    </td>
                    <td className="px-3 py-3 text-sm text-earth-600">{r.netType}</td>
                    <td className="px-3 py-3 text-sm text-right text-earth-700">{r.heightM}m</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'disease':
        if (records.diseases.length === 0) {
          return <EmptyState text="暂无病害记录" />;
        }
        const severityColors: Record<string, string> = {
          '轻微': 'bg-forest-100 text-forest-700',
          '中度': 'bg-amber-100 text-amber-700',
          '严重': 'bg-ginseng-100 text-ginseng-700',
        };
        const statusColors: Record<string, string> = {
          '待处理': 'bg-ginseng-100 text-ginseng-700',
          '处理中': 'bg-amber-100 text-amber-700',
          '已治愈': 'bg-forest-100 text-forest-700',
        };
        return (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-earth-100">
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">发现日期</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">病害类型</th>
                  <th className="px-3 py-2.5 text-center text-xs font-semibold text-earth-600">严重程度</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-earth-600">影响面积</th>
                  <th className="px-3 py-2.5 text-center text-xs font-semibold text-earth-600">状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-earth-50">
                {records.diseases.map(r => (
                  <tr key={r.id} className="hover:bg-forest-50/30">
                    <td className="px-3 py-3 text-sm text-earth-700">{r.foundDate}</td>
                    <td className="px-3 py-3 text-sm text-earth-700">{r.diseaseType}</td>
                    <td className="px-3 py-3 text-center">
                      <span className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium',
                        severityColors[r.severity] || 'bg-earth-100 text-earth-700'
                      )}>
                        {r.severity}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-sm text-right text-earth-700">{r.areaAffected}亩</td>
                    <td className="px-3 py-3 text-center">
                      <span className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium',
                        statusColors[r.status] || 'bg-earth-100 text-earth-700'
                      )}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'harvest':
        if (records.harvests.length === 0) {
          return <EmptyState text="暂无采收记录" />;
        }
        return (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-earth-100">
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">日期</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-earth-600">总株数</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-earth-600">总重量</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">天气</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-earth-600">操作员</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-earth-50">
                {records.harvests.map(r => (
                  <tr key={r.id} className="hover:bg-forest-50/30">
                    <td className="px-3 py-3 text-sm text-earth-700">{r.harvestDate}</td>
                    <td className="px-3 py-3 text-sm text-right text-earth-700 font-medium">
                      {r.totalCount.toLocaleString()}株
                    </td>
                    <td className="px-3 py-3 text-sm text-right">
                      <span className="text-earth-700 font-medium">{r.totalWeightKg}kg</span>
                    </td>
                    <td className="px-3 py-3 text-sm text-earth-600">{r.weather}</td>
                    <td className="px-3 py-3 text-sm text-earth-700">{r.operator}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden mx-4 flex flex-col">
        <div className="sticky top-0 z-10">
          <div className="bg-gradient-to-r from-forest-700 via-forest-600 to-forest-500 px-6 py-5">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-white truncate">{site.name}</h3>
                  <StatusTag status={site.status} />
                </div>
                <div className="flex items-center gap-1.5 text-forest-100 text-sm">
                  <MapPin className="w-4 h-4" />
                  <span>{site.location}</span>
                  <span className="mx-2 text-forest-300/50">|</span>
                  <span className="font-mono text-forest-200">{site.id}</span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0 ml-4"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="bg-white border-b border-earth-100 px-6 py-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-forest-100 flex items-center justify-center flex-shrink-0">
                  <Ruler className="w-5 h-5 text-forest-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-earth-500">面积</p>
                  <p className="text-sm font-semibold text-earth-800 truncate">{site.areaMu}亩</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Mountain className="w-5 h-5 text-blue-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-earth-500">坡度</p>
                  <p className="text-sm font-semibold text-earth-800 truncate">{site.slope}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-earth-100 flex items-center justify-center flex-shrink-0">
                  <Layers className="w-5 h-5 text-earth-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-earth-500">土壤类型</p>
                  <p className="text-sm font-semibold text-earth-800 truncate">{site.soilType}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-cyan-100 flex items-center justify-center flex-shrink-0">
                  <Thermometer className="w-5 h-5 text-cyan-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-earth-500">海拔</p>
                  <p className="text-sm font-semibold text-earth-800 truncate">{site.altitude}m</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <Sun className="w-5 h-5 text-amber-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-earth-500">郁闭度</p>
                  <p className="text-sm font-semibold text-earth-800 truncate">{site.canopyCoverage}%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-earth-50/50 border-b border-earth-100 px-6">
            <div className="flex gap-1">
              {DETAIL_TABS.map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                const count = tabRecordCounts[tab.key];
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all -mb-px',
                      isActive
                        ? 'border-forest-500 text-forest-700'
                        : 'border-transparent text-earth-500 hover:text-earth-700 hover:border-earth-200'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                    <span className={cn(
                      'px-1.5 py-0.5 rounded-full text-xs font-medium',
                      isActive ? 'bg-forest-100 text-forest-600' : 'bg-earth-200 text-earth-600'
                    )}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
}

export default function SiteSelection() {
  const { sites, addSite, updateSite } = useGinsengStore();

  const [statusFilter, setStatusFilter] = useState<SiteStatus | '全部'>('全部');
  const [soilFilter, setSoilFilter] = useState<string>('全部');
  const [searchQuery, setSearchQuery] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [editingSite, setEditingSite] = useState<GinsengSite | null>(null);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailSite, setDetailSite] = useState<GinsengSite | null>(null);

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

  const generateNextId = (): string => {
    const maxNum = sites.reduce((max, site) => {
      const match = site.id.match(/^S(\d{3})$/);
      if (match) {
        const num = parseInt(match[1], 10);
        return Math.max(max, num);
      }
      return max;
    }, 0);
    return `S${String(maxNum + 1).padStart(3, '0')}`;
  };

  const handleAddClick = () => {
    setFormMode('add');
    setEditingSite(null);
    setFormModalOpen(true);
  };

  const handleEditClick = (site: GinsengSite) => {
    setFormMode('edit');
    setEditingSite(site);
    setFormModalOpen(true);
  };

  const handleDetailClick = (site: GinsengSite) => {
    setDetailSite(site);
    setDetailModalOpen(true);
  };

  const handleFormSubmit = (data: FormData) => {
    if (formMode === 'add') {
      const newSite: GinsengSite = {
        id: generateNextId(),
        name: data.name.trim(),
        location: data.location.trim(),
        areaMu: Number(data.areaMu),
        slope: data.slope,
        soilType: data.soilType,
        altitude: Number(data.altitude),
        canopyCoverage: Number(data.canopyCoverage),
        status: data.status,
        createdAt: new Date().toISOString().split('T')[0],
        notes: data.notes.trim() || undefined,
      };
      addSite(newSite);
    } else if (formMode === 'edit' && editingSite) {
      updateSite(editingSite.id, {
        name: data.name.trim(),
        location: data.location.trim(),
        areaMu: Number(data.areaMu),
        slope: data.slope,
        soilType: data.soilType,
        altitude: Number(data.altitude),
        canopyCoverage: Number(data.canopyCoverage),
        status: data.status,
        notes: data.notes.trim() || undefined,
      });
    }
    setFormModalOpen(false);
    setEditingSite(null);
  };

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

            <button
              onClick={handleAddClick}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-forest-gradient text-white font-medium text-sm shadow-lg shadow-forest-600/30 hover:shadow-xl hover:shadow-forest-600/40 hover:-translate-y-0.5 transition-all active:translate-y-0"
            >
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
                          onClick={() => handleDetailClick(site)}
                          title="查看详情"
                          className="p-1.5 rounded-md text-earth-500 hover:text-forest-600 hover:bg-forest-50 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditClick(site)}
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

      <SiteFormModal
        open={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditingSite(null);
        }}
        mode={formMode}
        initialData={editingSite || undefined}
        onSubmit={handleFormSubmit}
      />

      <SiteDetailModal
        open={detailModalOpen}
        onClose={() => {
          setDetailModalOpen(false);
          setDetailSite(null);
        }}
        site={detailSite}
      />
    </div>
  );
}
