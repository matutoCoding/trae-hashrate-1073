import { useState, useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip as ReTooltip,
  Legend as ReLegend, ResponsiveContainer
} from 'recharts';
import {
  Bug, Droplets, Scissors, ChartPie, Leaf,
  Scale, Users, CalendarDays, CloudSun, Plus
} from 'lucide-react';
import { useGinsengStore } from '@/store';
import type { Grade, Severity, DiseaseType, DiseaseRecord, HarvestRecord, GradingRecord } from '@/types';

type TabKey = 'disease' | 'harvest' | 'grading';

const severityStyles: Record<Severity, { bg: string; text: string; dot: string; label: string }> = {
  轻微: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500', label: '轻微' },
  中度: { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500', label: '中度' },
  严重: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', label: '严重' },
};

const statusStyles: Record<string, { bg: string; text: string }> = {
  待处理: { bg: 'bg-ginseng-100', text: 'text-ginseng-700' },
  处理中: { bg: 'bg-amber-100', text: 'text-amber-700' },
  已治愈: { bg: 'bg-forest-100', text: 'text-forest-700' },
};

const gradeStyles: Record<Grade, { bg: string; text: string; border: string }> = {
  特等: { bg: 'bg-gradient-to-r from-amber-300 to-yellow-400', text: 'text-amber-950', border: 'border-amber-500' },
  一等: { bg: 'bg-gradient-to-r from-amber-200 to-yellow-300', text: 'text-amber-900', border: 'border-amber-400' },
  二等: { bg: 'bg-gradient-to-r from-yellow-200 to-amber-100', text: 'text-yellow-900', border: 'border-yellow-500' },
  三等: { bg: 'bg-gradient-to-r from-stone-200 to-stone-300', text: 'text-stone-700', border: 'border-stone-400' },
  等外: { bg: 'bg-gradient-to-r from-stone-300 to-stone-400', text: 'text-stone-800', border: 'border-stone-500' },
};

const PIE_COLORS = ['#f4b942', '#ffd888', '#e1c9ab', '#94a3b8', '#64748b'];

function getTodayDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function generateId(prefix: string, existingIds: string[]): string {
  let maxNum = 0;
  existingIds.forEach(id => {
    if (id.startsWith(prefix)) {
      const num = parseInt(id.slice(prefix.length), 10);
      if (!isNaN(num) && num > maxNum) maxNum = num;
    }
  });
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}

type DiseaseFormData = Omit<DiseaseRecord, 'id'>;
type HarvestFormData = Omit<HarvestRecord, 'id'>;
type GradingFormData = Omit<GradingRecord, 'id'>;

export default function Harvest() {
  const {
    diseaseRecords, harvestRecords, gradingRecords, sites,
    getSiteNameById, addDisease, addHarvest, addGrading
  } = useGinsengStore();

  const [activeTab, setActiveTab] = useState<TabKey>('disease');

  const [showDiseaseModal, setShowDiseaseModal] = useState(false);
  const [showHarvestModal, setShowHarvestModal] = useState(false);
  const [showGradingModal, setShowGradingModal] = useState(false);

  const [diseaseForm, setDiseaseForm] = useState<DiseaseFormData>({
    siteId: '',
    foundDate: getTodayDate(),
    diseaseType: '锈病',
    severity: '轻微',
    areaAffected: 0,
    treatment: '',
    treatmentDate: getTodayDate(),
    status: '待处理',
  });
  const [diseaseErrors, setDiseaseErrors] = useState<Record<string, string>>({});

  const [harvestForm, setHarvestForm] = useState<HarvestFormData>({
    siteId: '',
    harvestDate: getTodayDate(),
    totalCount: 0,
    totalWeightKg: 0,
    weather: '晴',
    operator: '',
    notes: '',
  });
  const [harvestErrors, setHarvestErrors] = useState<Record<string, string>>({});

  const [gradingForm, setGradingForm] = useState<GradingFormData>({
    siteId: '',
    harvestId: '',
    grade: '特等',
    count: 0,
    weightKg: 0,
    gradingDate: getTodayDate(),
    grader: '',
  });
  const [gradingErrors, setGradingErrors] = useState<Record<string, string>>({});

  const sortedDiseases = useMemo(() =>
    [...diseaseRecords].sort((a, b) => b.foundDate.localeCompare(a.foundDate)),
    [diseaseRecords]
  );

  const sortedHarvests = useMemo(() =>
    [...harvestRecords].sort((a, b) => b.harvestDate.localeCompare(a.harvestDate)),
    [harvestRecords]
  );

  const sortedGradings = useMemo(() =>
    [...gradingRecords].sort((a, b) => b.gradingDate.localeCompare(a.gradingDate)),
    [gradingRecords]
  );

  const harvestStats = useMemo(() => {
    const totalHarvests = harvestRecords.length;
    const totalPlants = harvestRecords.reduce((s, h) => s + h.totalCount, 0);
    const totalWeight = harvestRecords.reduce((s, h) => s + h.totalWeightKg, 0);
    const avgWeight = totalPlants > 0 ? (totalWeight * 1000 / totalPlants).toFixed(1) : '0';
    return { totalHarvests, totalPlants, totalWeight, avgWeight };
  }, [harvestRecords]);

  const gradeDistribution = useMemo(() => {
    const map = new Map<Grade, { count: number; weight: number }>();
    (['特等', '一等', '二等', '三等', '等外'] as Grade[]).forEach(g =>
      map.set(g, { count: 0, weight: 0 })
    );
    gradingRecords.forEach(r => {
      const cur = map.get(r.grade)!;
      cur.count += r.count;
      cur.weight += r.weightKg;
    });
    return Array.from(map.entries()).map(([grade, val]) => ({
      name: `${grade}参`,
      grade,
      数量: val.count,
      重量: val.weight,
    }));
  }, [gradingRecords]);

  const harvestOptions = useMemo(() =>
    harvestRecords.map(h => ({
      id: h.id,
      label: `${h.id} - ${h.harvestDate}`,
    })),
    [harvestRecords]
  );

  const validateDiseaseForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!diseaseForm.siteId) errors.siteId = '请选择参地';
    if (!diseaseForm.foundDate) errors.foundDate = '请选择发现日期';
    if (!diseaseForm.diseaseType) errors.diseaseType = '请选择病害类型';
    if (!diseaseForm.severity) errors.severity = '请选择严重程度';
    setDiseaseErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleDiseaseSubmit = () => {
    if (!validateDiseaseForm()) return;
    const newId = generateId('DS', diseaseRecords.map(r => r.id));
    addDisease({ ...diseaseForm, id: newId });
    setShowDiseaseModal(false);
    setDiseaseForm({
      siteId: '',
      foundDate: getTodayDate(),
      diseaseType: '锈病',
      severity: '轻微',
      areaAffected: 0,
      treatment: '',
      treatmentDate: getTodayDate(),
      status: '待处理',
    });
    setDiseaseErrors({});
  };

  const validateHarvestForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!harvestForm.siteId) errors.siteId = '请选择参地';
    if (!harvestForm.harvestDate) errors.harvestDate = '请选择采收日期';
    if (!harvestForm.totalCount || harvestForm.totalCount <= 0) errors.totalCount = '请输入总株数';
    if (!harvestForm.totalWeightKg || harvestForm.totalWeightKg <= 0) errors.totalWeightKg = '请输入总重量';
    if (!harvestForm.operator.trim()) errors.operator = '请输入操作人员';
    setHarvestErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleHarvestSubmit = () => {
    if (!validateHarvestForm()) return;
    const newId = generateId('HV', harvestRecords.map(r => r.id));
    addHarvest({ ...harvestForm, id: newId });
    setShowHarvestModal(false);
    setHarvestForm({
      siteId: '',
      harvestDate: getTodayDate(),
      totalCount: 0,
      totalWeightKg: 0,
      weather: '晴',
      operator: '',
      notes: '',
    });
    setHarvestErrors({});
  };

  const validateGradingForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!gradingForm.siteId) errors.siteId = '请选择参地';
    if (!gradingForm.grade) errors.grade = '请选择等级';
    if (!gradingForm.count || gradingForm.count <= 0) errors.count = '请输入数量';
    if (!gradingForm.weightKg || gradingForm.weightKg <= 0) errors.weightKg = '请输入重量';
    if (!gradingForm.grader.trim()) errors.grader = '请输入分级员';
    setGradingErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleGradingSubmit = () => {
    if (!validateGradingForm()) return;
    const newId = generateId('GD', gradingRecords.map(r => r.id));
    addGrading({ ...gradingForm, id: newId });
    setShowGradingModal(false);
    setGradingForm({
      siteId: '',
      harvestId: '',
      grade: '特等',
      count: 0,
      weightKg: 0,
      gradingDate: getTodayDate(),
      grader: '',
    });
    setGradingErrors({});
  };

  const tabs: { key: TabKey; label: string; icon: typeof Bug; color: string }[] = [
    { key: 'disease', label: '病害防治', icon: Bug, color: 'from-ginseng-500 to-ginseng-600' },
    { key: 'harvest', label: '起参点数', icon: Scissors, color: 'from-amber-500 to-amber-600' },
    { key: 'grading', label: '鲜参分等', icon: ChartPie, color: 'from-forest-500 to-forest-600' },
  ];

  return (
    <div className="p-6 space-y-6 min-h-screen" style={{ backgroundColor: '#f1f8ee' }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-ginseng-500 to-ginseng-600 flex items-center justify-center shadow-lg">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-forest-900">采收与品质管理</h1>
            <p className="text-sm text-forest-700 mt-0.5">病害防治 · 起参点数 · 鲜参分等定级</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden border border-forest-200">
        <div className="flex border-b border-forest-100 bg-gradient-to-r from-forest-50 to-emerald-50">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 font-medium transition-all relative ${
                  isActive
                    ? `text-white bg-gradient-to-r ${tab.color}`
                    : 'text-forest-700 hover:bg-forest-100/60'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-400" />
                )}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === 'disease' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-forest-800">病害记录统计</h2>
                <button
                  onClick={() => setShowDiseaseModal(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-ginseng-500 to-red-500 text-white rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 font-medium"
                >
                  <Plus className="w-4 h-4" />
                  新增病害记录
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {(['待处理', '处理中', '已治愈'] as const).map(status => {
                  const count = diseaseRecords.filter(d => d.status === status).length;
                  const style = statusStyles[status];
                  return (
                    <div key={status} className="p-4 rounded-xl bg-gradient-to-br from-white to-forest-50 border border-forest-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${style.bg} ${style.text}`}>
                          {status}
                        </span>
                        <Droplets className="w-4 h-4 text-ginseng-500" />
                      </div>
                      <p className="text-3xl font-bold text-forest-900">{count}</p>
                      <p className="text-xs text-forest-600 mt-1">记录数</p>
                    </div>
                  );
                })}
                <div className="p-4 rounded-xl bg-gradient-to-br from-ginseng-50 to-amber-50 border border-ginseng-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-ginseng-700">严重病害</span>
                    <Bug className="w-4 h-4 text-ginseng-500" />
                  </div>
                  <p className="text-3xl font-bold text-ginseng-700">
                    {diseaseRecords.filter(d => d.severity === '严重').length}
                  </p>
                  <p className="text-xs text-ginseng-600 mt-1">需紧急处理</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-forest-100">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gradient-to-r from-forest-600 to-forest-700 text-white">
                      <th className="px-4 py-3 text-left font-semibold">参地名称</th>
                      <th className="px-4 py-3 text-left font-semibold">发现日期</th>
                      <th className="px-4 py-3 text-left font-semibold">病害类型</th>
                      <th className="px-4 py-3 text-left font-semibold">严重程度</th>
                      <th className="px-4 py-3 text-left font-semibold">影响面积</th>
                      <th className="px-4 py-3 text-left font-semibold">处理方案</th>
                      <th className="px-4 py-3 text-left font-semibold">处理日期</th>
                      <th className="px-4 py-3 text-left font-semibold">状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedDiseases.map((r, idx) => {
                      const sev = severityStyles[r.severity];
                      const st = statusStyles[r.status];
                      return (
                        <tr
                          key={r.id}
                          className={`border-b border-forest-50 hover:bg-amber-50/40 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-forest-50/20'}`}
                        >
                          <td className="px-4 py-3 font-medium text-forest-900">
                            {getSiteNameById(r.siteId)}
                          </td>
                          <td className="px-4 py-3 text-forest-700 font-mono text-xs">{r.foundDate}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                              r.diseaseType === '锈病' ? 'bg-orange-100 text-orange-700' :
                              r.diseaseType === '立枯病' ? 'bg-purple-100 text-purple-700' :
                              r.diseaseType === '疫病' ? 'bg-red-100 text-red-700' :
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {r.diseaseType}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${sev.bg} ${sev.text}`}>
                                <span className={`w-2 h-2 rounded-full ${sev.dot}`} />
                                {sev.label}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-forest-700 font-medium">{r.areaAffected} 亩</td>
                          <td className="px-4 py-3 text-forest-600 text-xs max-w-[220px]">{r.treatment}</td>
                          <td className="px-4 py-3 text-forest-700 font-mono text-xs">{r.treatmentDate}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${st.bg} ${st.text}`}>
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'harvest' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-forest-800">采收统计概览</h2>
                <button
                  onClick={() => setShowHarvestModal(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-white rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 font-medium"
                >
                  <Plus className="w-4 h-4" />
                  新增采收记录
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-ginseng-500 via-ginseng-600 to-ginseng-700 text-white shadow-lg relative overflow-hidden">
                  <Scissors className="absolute right-4 top-4 w-10 h-10 text-white/20" />
                  <p className="text-ginseng-100 text-sm font-medium">采收批次</p>
                  <p className="text-4xl font-bold mt-2">{harvestStats.totalHarvests}</p>
                  <p className="text-ginseng-200 text-xs mt-1">次记录</p>
                </div>
                <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-white shadow-lg relative overflow-hidden">
                  <Users className="absolute right-4 top-4 w-10 h-10 text-white/20" />
                  <p className="text-amber-100 text-sm font-medium">起参总株数</p>
                  <p className="text-4xl font-bold mt-2">{harvestStats.totalPlants.toLocaleString()}</p>
                  <p className="text-amber-200 text-xs mt-1">株</p>
                </div>
                <div className="p-5 rounded-2xl bg-gradient-to-br from-forest-500 via-forest-600 to-forest-700 text-white shadow-lg relative overflow-hidden">
                  <Scale className="absolute right-4 top-4 w-10 h-10 text-white/20" />
                  <p className="text-forest-100 text-sm font-medium">鲜参总重量</p>
                  <p className="text-4xl font-bold mt-2">{harvestStats.totalWeight.toLocaleString()}</p>
                  <p className="text-forest-200 text-xs mt-1">公斤 (kg)</p>
                </div>
                <div className="p-5 rounded-2xl bg-gradient-to-br from-earth-400 via-earth-500 to-earth-600 text-white shadow-lg relative overflow-hidden">
                  <Leaf className="absolute right-4 top-4 w-10 h-10 text-white/20" />
                  <p className="text-earth-100 text-sm font-medium">平均单株重</p>
                  <p className="text-4xl font-bold mt-2">{harvestStats.avgWeight}</p>
                  <p className="text-earth-200 text-xs mt-1">克/株 (g)</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-forest-100">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gradient-to-r from-amber-500 to-amber-600 text-white">
                      <th className="px-4 py-3 text-left font-semibold">参地名称</th>
                      <th className="px-4 py-3 text-left font-semibold">采收日期</th>
                      <th className="px-4 py-3 text-left font-semibold">总株数</th>
                      <th className="px-4 py-3 text-left font-semibold">总重量</th>
                      <th className="px-4 py-3 text-left font-semibold">天气</th>
                      <th className="px-4 py-3 text-left font-semibold">操作人员</th>
                      <th className="px-4 py-3 text-left font-semibold">平均单株</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedHarvests.map((r, idx) => (
                      <tr
                        key={r.id}
                        className={`border-b border-forest-50 hover:bg-amber-50/50 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-forest-50/30'}`}
                      >
                        <td className="px-4 py-3 font-medium text-forest-900">
                          {getSiteNameById(r.siteId)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 text-forest-700 font-mono text-xs">
                            <CalendarDays className="w-3.5 h-3.5 text-amber-600" />
                            {r.harvestDate}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-bold text-ginseng-700">{r.totalCount.toLocaleString()}</span>
                          <span className="text-xs text-forest-500 ml-1">株</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-bold text-forest-700">{r.totalWeightKg.toLocaleString()}</span>
                          <span className="text-xs text-forest-500 ml-1">kg</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs">
                            <CloudSun className="w-3.5 h-3.5" />
                            {r.weather}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-forest-700">{r.operator}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 font-bold text-xs">
                            {(r.totalWeightKg * 1000 / r.totalCount).toFixed(1)} g
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'grading' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-forest-800">等级分布概览</h2>
                <button
                  onClick={() => setShowGradingModal(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-forest-500 to-emerald-500 text-white rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 font-medium"
                >
                  <Plus className="w-4 h-4" />
                  新增分级记录
                </button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-2">
                {gradeDistribution.map((g, i) => {
                  const style = gradeStyles[g.grade as Grade];
                  return (
                    <div
                      key={g.grade}
                      className={`p-4 rounded-2xl border-2 ${style.border} ${style.bg} shadow-sm`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-sm font-bold ${style.text}`}>{g.grade}</span>
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[i] }}
                        />
                      </div>
                      <p className={`text-2xl font-bold ${style.text}`}>
                        {g.数量.toLocaleString()}
                      </p>
                      <p className={`text-xs ${style.text} opacity-80 mt-0.5`}>
                        {g.重量.toFixed(1)} kg
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-gradient-to-br from-forest-50 to-amber-50 rounded-2xl p-5 border border-forest-100">
                  <h3 className="text-base font-bold text-forest-800 mb-4 flex items-center gap-2">
                    <ChartPie className="w-5 h-5 text-amber-600" />
                    各等级数量分布
                  </h3>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={gradeDistribution.filter(g => g.数量 > 0)}
                          dataKey="数量"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={90}
                          paddingAngle={3}
                          strokeWidth={2}
                          stroke="#fff"
                        >
                          {gradeDistribution.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i]} />
                          ))}
                        </Pie>
                        <ReTooltip
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: '12px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                          }}
                          formatter={(v: number) => [`${v.toLocaleString()} 株`, '数量']}
                        />
                        <ReLegend
                          verticalAlign="bottom"
                          height={36}
                          wrapperStyle={{ fontSize: '12px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-2 overflow-x-auto rounded-xl border border-forest-100">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gradient-to-r from-forest-600 to-emerald-600 text-white">
                        <th className="px-4 py-3 text-left font-semibold">参地名称</th>
                        <th className="px-4 py-3 text-left font-semibold">采收批次</th>
                        <th className="px-4 py-3 text-left font-semibold">等级</th>
                        <th className="px-4 py-3 text-left font-semibold">数量</th>
                        <th className="px-4 py-3 text-left font-semibold">重量</th>
                        <th className="px-4 py-3 text-left font-semibold">分级日期</th>
                        <th className="px-4 py-3 text-left font-semibold">分级员</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedGradings.map((r, idx) => {
                        const gs = gradeStyles[r.grade];
                        return (
                          <tr
                            key={r.id}
                            className={`border-b border-forest-50 hover:bg-amber-50/40 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-forest-50/20'}`}
                          >
                            <td className="px-4 py-3 font-medium text-forest-900">
                              {getSiteNameById(r.siteId)}
                            </td>
                            <td className="px-4 py-3 text-forest-600 font-mono text-xs">{r.harvestId}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold border ${gs.bg} ${gs.text} ${gs.border}`}>
                                {r.grade}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-bold text-ginseng-700">{r.count.toLocaleString()}</span>
                              <span className="text-xs text-forest-500 ml-1">株</span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-bold text-forest-700">{r.weightKg.toFixed(1)}</span>
                              <span className="text-xs text-forest-500 ml-1">kg</span>
                            </td>
                            <td className="px-4 py-3 text-forest-700 font-mono text-xs">{r.gradingDate}</td>
                            <td className="px-4 py-3 text-forest-700">{r.grader}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showDiseaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-5 bg-gradient-to-r from-ginseng-500 to-red-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">新增病害记录</h3>
                  <p className="text-xs text-white/80">填写病害发生与处理信息</p>
                </div>
              </div>
              <button
                onClick={() => setShowDiseaseModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">参地选择 <span className="text-red-500">*</span></label>
                <select
                  value={diseaseForm.siteId}
                  onChange={(e) => setDiseaseForm({ ...diseaseForm, siteId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-ginseng-400 focus:border-transparent transition-all"
                >
                  <option value="">-- 请选择参地 --</option>
                  {sites.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                {diseaseErrors.siteId && <p className="text-red-500 text-xs mt-1">{diseaseErrors.siteId}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">发现日期 <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    value={diseaseForm.foundDate}
                    onChange={(e) => setDiseaseForm({ ...diseaseForm, foundDate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-ginseng-400 focus:border-transparent transition-all"
                  />
                  {diseaseErrors.foundDate && <p className="text-red-500 text-xs mt-1">{diseaseErrors.foundDate}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">病害类型 <span className="text-red-500">*</span></label>
                  <select
                    value={diseaseForm.diseaseType}
                    onChange={(e) => setDiseaseForm({ ...diseaseForm, diseaseType: e.target.value as DiseaseType })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-ginseng-400 focus:border-transparent transition-all"
                  >
                    <option value="锈病">锈病</option>
                    <option value="立枯病">立枯病</option>
                    <option value="疫病">疫病</option>
                    <option value="菌核病">菌核病</option>
                    <option value="其他">其他</option>
                  </select>
                  {diseaseErrors.diseaseType && <p className="text-red-500 text-xs mt-1">{diseaseErrors.diseaseType}</p>}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">严重程度 <span className="text-red-500">*</span></label>
                <div className="flex gap-3">
                  {(['轻微', '中度', '严重'] as Severity[]).map(sev => {
                    const style = severityStyles[sev];
                    const isActive = diseaseForm.severity === sev;
                    return (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setDiseaseForm({ ...diseaseForm, severity: sev })}
                        className={`flex-1 py-2.5 rounded-xl border-2 font-medium text-sm transition-all ${
                          isActive
                            ? `${style.bg} ${style.text} border-current`
                            : 'bg-white text-forest-600 border-forest-200 hover:border-forest-300'
                        }`}
                      >
                        {sev}
                      </button>
                    );
                  })}
                </div>
                {diseaseErrors.severity && <p className="text-red-500 text-xs mt-1">{diseaseErrors.severity}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">影响面积（亩）</label>
                <input
                  type="number"
                  value={diseaseForm.areaAffected}
                  onChange={(e) => setDiseaseForm({ ...diseaseForm, areaAffected: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-ginseng-400 focus:border-transparent transition-all"
                  placeholder="0"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">处理方案</label>
                <textarea
                  rows={3}
                  value={diseaseForm.treatment}
                  onChange={(e) => setDiseaseForm({ ...diseaseForm, treatment: e.target.value })}
                  placeholder="请输入处理措施和用药方案..."
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 placeholder:text-forest-300 focus:outline-none focus:ring-2 focus:ring-ginseng-400 focus:border-transparent transition-all resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">处理日期</label>
                  <input
                    type="date"
                    value={diseaseForm.treatmentDate}
                    onChange={(e) => setDiseaseForm({ ...diseaseForm, treatmentDate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-ginseng-400 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">状态</label>
                  <select
                    value={diseaseForm.status}
                    onChange={(e) => setDiseaseForm({ ...diseaseForm, status: e.target.value as '待处理' | '处理中' | '已治愈' })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-ginseng-400 focus:border-transparent transition-all"
                  >
                    <option value="待处理">待处理</option>
                    <option value="处理中">处理中</option>
                    <option value="已治愈">已治愈</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-ginseng-50/50 flex items-center justify-end gap-3 border-t border-ginseng-100">
              <button
                onClick={() => setShowDiseaseModal(false)}
                className="px-5 py-2.5 rounded-xl border border-ginseng-200 text-ginseng-700 hover:bg-white font-medium transition-all"
              >
                取消
              </button>
              <button
                onClick={handleDiseaseSubmit}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-ginseng-500 to-red-500 text-white shadow-lg hover:shadow-xl font-medium transition-all"
              >
                确认提交
              </button>
            </div>
          </div>
        </div>
      )}

      {showHarvestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-5 bg-gradient-to-r from-amber-400 to-yellow-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">新增采收记录</h3>
                  <p className="text-xs text-white/80">填写起参采收信息</p>
                </div>
              </div>
              <button
                onClick={() => setShowHarvestModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">参地选择 <span className="text-red-500">*</span></label>
                <select
                  value={harvestForm.siteId}
                  onChange={(e) => setHarvestForm({ ...harvestForm, siteId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                >
                  <option value="">-- 请选择参地 --</option>
                  {sites.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                {harvestErrors.siteId && <p className="text-red-500 text-xs mt-1">{harvestErrors.siteId}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">采收日期 <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    value={harvestForm.harvestDate}
                    onChange={(e) => setHarvestForm({ ...harvestForm, harvestDate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                  />
                  {harvestErrors.harvestDate && <p className="text-red-500 text-xs mt-1">{harvestErrors.harvestDate}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">天气</label>
                  <select
                    value={harvestForm.weather}
                    onChange={(e) => setHarvestForm({ ...harvestForm, weather: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                  >
                    <option value="晴">晴</option>
                    <option value="多云">多云</option>
                    <option value="阴">阴</option>
                    <option value="小雨">小雨</option>
                    <option value="雾">雾</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">总株数 <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    value={harvestForm.totalCount}
                    onChange={(e) => setHarvestForm({ ...harvestForm, totalCount: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                    placeholder="0"
                  />
                  {harvestErrors.totalCount && <p className="text-red-500 text-xs mt-1">{harvestErrors.totalCount}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">总重量 (kg) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    value={harvestForm.totalWeightKg}
                    onChange={(e) => setHarvestForm({ ...harvestForm, totalWeightKg: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                    placeholder="0"
                    step="0.1"
                  />
                  {harvestErrors.totalWeightKg && <p className="text-red-500 text-xs mt-1">{harvestErrors.totalWeightKg}</p>}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">操作人员 <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={harvestForm.operator}
                  onChange={(e) => setHarvestForm({ ...harvestForm, operator: e.target.value })}
                  placeholder="请输入操作人员姓名"
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 placeholder:text-forest-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                />
                {harvestErrors.operator && <p className="text-red-500 text-xs mt-1">{harvestErrors.operator}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">备注</label>
                <textarea
                  rows={2}
                  value={harvestForm.notes}
                  onChange={(e) => setHarvestForm({ ...harvestForm, notes: e.target.value })}
                  placeholder="可填写采收过程中的特殊情况..."
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 placeholder:text-forest-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all resize-none"
                />
              </div>
            </div>
            <div className="px-6 py-4 bg-amber-50/50 flex items-center justify-end gap-3 border-t border-amber-100">
              <button
                onClick={() => setShowHarvestModal(false)}
                className="px-5 py-2.5 rounded-xl border border-amber-200 text-amber-700 hover:bg-white font-medium transition-all"
              >
                取消
              </button>
              <button
                onClick={handleHarvestSubmit}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-white shadow-lg hover:shadow-xl font-medium transition-all"
              >
                确认提交
              </button>
            </div>
          </div>
        </div>
      )}

      {showGradingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-5 bg-gradient-to-r from-forest-500 to-emerald-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">新增分级记录</h3>
                  <p className="text-xs text-white/80">填写鲜参分等定级信息</p>
                </div>
              </div>
              <button
                onClick={() => setShowGradingModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">参地选择 <span className="text-red-500">*</span></label>
                <select
                  value={gradingForm.siteId}
                  onChange={(e) => setGradingForm({ ...gradingForm, siteId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
                >
                  <option value="">-- 请选择参地 --</option>
                  {sites.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                {gradingErrors.siteId && <p className="text-red-500 text-xs mt-1">{gradingErrors.siteId}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">关联采收批次（可选）</label>
                <select
                  value={gradingForm.harvestId}
                  onChange={(e) => setGradingForm({ ...gradingForm, harvestId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
                >
                  <option value="">-- 无 --</option>
                  {harvestOptions.map(h => (
                    <option key={h.id} value={h.id}>{h.label}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">等级 <span className="text-red-500">*</span></label>
                  <select
                    value={gradingForm.grade}
                    onChange={(e) => setGradingForm({ ...gradingForm, grade: e.target.value as Grade })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
                  >
                    <option value="特等">特等</option>
                    <option value="一等">一等</option>
                    <option value="二等">二等</option>
                    <option value="三等">三等</option>
                    <option value="等外">等外</option>
                  </select>
                  {gradingErrors.grade && <p className="text-red-500 text-xs mt-1">{gradingErrors.grade}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">分级日期</label>
                  <input
                    type="date"
                    value={gradingForm.gradingDate}
                    onChange={(e) => setGradingForm({ ...gradingForm, gradingDate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">数量（株） <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    value={gradingForm.count}
                    onChange={(e) => setGradingForm({ ...gradingForm, count: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
                    placeholder="0"
                  />
                  {gradingErrors.count && <p className="text-red-500 text-xs mt-1">{gradingErrors.count}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest-700 mb-1.5">重量 (kg) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    value={gradingForm.weightKg}
                    onChange={(e) => setGradingForm({ ...gradingForm, weightKg: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
                    placeholder="0"
                    step="0.1"
                  />
                  {gradingErrors.weightKg && <p className="text-red-500 text-xs mt-1">{gradingErrors.weightKg}</p>}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-700 mb-1.5">分级员 <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={gradingForm.grader}
                  onChange={(e) => setGradingForm({ ...gradingForm, grader: e.target.value })}
                  placeholder="请输入分级员姓名"
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-forest-800 placeholder:text-forest-300 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
                />
                {gradingErrors.grader && <p className="text-red-500 text-xs mt-1">{gradingErrors.grader}</p>}
              </div>
            </div>
            <div className="px-6 py-4 bg-forest-50/50 flex items-center justify-end gap-3 border-t border-forest-100">
              <button
                onClick={() => setShowGradingModal(false)}
                className="px-5 py-2.5 rounded-xl border border-forest-200 text-forest-700 hover:bg-white font-medium transition-all"
              >
                取消
              </button>
              <button
                onClick={handleGradingSubmit}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-forest-500 to-emerald-500 text-white shadow-lg hover:shadow-xl font-medium transition-all"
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
