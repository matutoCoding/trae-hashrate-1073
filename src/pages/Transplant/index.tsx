import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend, ResponsiveContainer,
} from 'recharts';
import {
  Plus, Info, Leaf, Droplets, Sprout, Trees,
  Ruler, FileText, TrendingUp, PieChart as PieIcon,
} from 'lucide-react';
import { useGinsengStore } from '@/store';
import { cn } from '@/lib/utils';
import type { TransplantRecord, FertilizerRecord } from '@/types';

const PIE_COLORS = ['#549341', '#b47344', '#71ae5a', '#c08a55', '#3f7632', '#a05e3a'];

export default function TransplantPage() {
  const { transplantRecords, fertilizerRecords, getSiteNameById, sites, addTransplant, addFertilizer } = useGinsengStore();

  const [showTransplantModal, setShowTransplantModal] = useState(false);
  const [showFertilizerModal, setShowFertilizerModal] = useState(false);
  const [densityConfig, setDensityConfig] = useState({ min: 40, max: 50, recommended: 45 });

  const [transplantForm, setTransplantForm] = useState<Partial<TransplantRecord>>({
    siteId: '',
    transplantDate: new Date().toISOString().slice(0, 10),
    seedlingAge: '二年生',
    densityPerSqm: 45,
    totalPlants: 0,
    notes: '',
  });

  const [fertilizerForm, setFertilizerForm] = useState<Partial<FertilizerRecord>>({
    siteId: '',
    transplantId: '',
    applyDate: new Date().toISOString().slice(0, 10),
    fertilizerType: '腐熟农家肥（鹿粪）',
    amountKg: 0,
    method: '穴施',
    notes: '',
  });

  const densityChartData = useMemo(() => {
    return transplantRecords.map(r => ({
      参地: getSiteNameById(r.siteId).replace(/长白|参地|林地|参场/g, '').slice(0, 6),
      密度: r.densityPerSqm,
      推荐范围: densityConfig.recommended,
    }));
  }, [transplantRecords, getSiteNameById, densityConfig.recommended]);

  const fertilizerPieData = useMemo(() => {
    const map = new Map<string, number>();
    fertilizerRecords.forEach(r => {
      map.set(r.fertilizerType, (map.get(r.fertilizerType) || 0) + r.amountKg);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [fertilizerRecords]);

  const densityStats = useMemo(() => {
    if (transplantRecords.length === 0) return { avg: 0, min: 0, max: 0, count: 0 };
    const densities = transplantRecords.map(r => r.densityPerSqm);
    return {
      avg: Math.round(densities.reduce((a, b) => a + b, 0) / densities.length),
      min: Math.min(...densities),
      max: Math.max(...densities),
      count: transplantRecords.length,
    };
  }, [transplantRecords]);

  const fertilizerStats = useMemo(() => {
    const total = fertilizerRecords.reduce((s, r) => s + r.amountKg, 0);
    return { total, count: fertilizerRecords.length, types: fertilizerPieData.length };
  }, [fertilizerRecords, fertilizerPieData]);

  const handleAddTransplant = () => {
    if (!transplantForm.siteId) return;
    const id = `TP${String(Date.now()).slice(-6)}`;
    addTransplant({ id, ...transplantForm } as TransplantRecord);
    setShowTransplantModal(false);
    setTransplantForm({
      siteId: '',
      transplantDate: new Date().toISOString().slice(0, 10),
      seedlingAge: '二年生',
      densityPerSqm: 45,
      totalPlants: 0,
      notes: '',
    });
  };

  const handleAddFertilizer = () => {
    if (!fertilizerForm.siteId) return;
    const id = `FT${String(Date.now()).slice(-6)}`;
    addFertilizer({ id, ...fertilizerForm } as FertilizerRecord);
    setShowFertilizerModal(false);
    setFertilizerForm({
      siteId: '',
      transplantId: '',
      applyDate: new Date().toISOString().slice(0, 10),
      fertilizerType: '腐熟农家肥（鹿粪）',
      amountKg: 0,
      method: '穴施',
      notes: '',
    });
  };

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Ruler className="w-5 h-5" />}
          label="平均移栽密度"
          value={`${densityStats.avg} 株/m²`}
          trend="推荐 40-50"
          color="forest"
        />
        <StatCard
          icon={<Sprout className="w-5 h-5" />}
          label="移栽记录总数"
          value={`${densityStats.count} 条`}
          trend={`密度范围 ${densityStats.min}-${densityStats.max}`}
          color="earth"
        />
        <StatCard
          icon={<Droplets className="w-5 h-5" />}
          label="施肥总用量"
          value={`${fertilizerStats.total.toLocaleString()} kg`}
          trend={`${fertilizerStats.count} 条记录`}
          color="forest"
        />
        <StatCard
          icon={<Trees className="w-5 h-5" />}
          label="肥料类型"
          value={`${fertilizerStats.types} 种`}
          trend="农家肥为主"
          color="earth"
        />
      </div>

      {/* 二年生移栽密度配置卡片 */}
      <div className="bg-white rounded-xl shadow-card border border-earth-100 overflow-hidden">
        <div className="bg-forest-gradient px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center text-white">
                <Ruler className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-white font-semibold text-lg">二年生移栽密度配置</h2>
                <p className="text-forest-100 text-sm">人参移栽密度标准化管理</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 密度范围对照说明 */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-earth-700 font-medium">
                <Info className="w-4 h-4 text-earth-500" />
                <span>密度范围对照说明</span>
              </div>
              <div className="bg-earth-50 rounded-lg p-4 border border-earth-100 space-y-3">
                <DensityRangeItem label="最低密度" value="40 株/m²" desc="适用于土壤肥沃、苗木较大地块" status="正常" />
                <DensityRangeItem label="推荐密度" value="45 株/m²" desc="二年生参苗标准配置" status="推荐" highlight />
                <DensityRangeItem label="最高密度" value="50 株/m²" desc="适用于土壤一般、苗木较小地块" status="上限" />
              </div>
              <div className="flex items-start gap-2 text-xs text-earth-600 bg-amber-50 p-3 rounded-lg border border-amber-100">
                <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>二年生参苗行距一般为 15-20cm，株距 10-12cm，每亩约 2.6-3.3 万株。</span>
              </div>
            </div>

            {/* 配置面板 */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 text-earth-700 font-medium mb-4">
                <FileText className="w-4 h-4 text-earth-500" />
                <span>配置面板</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <ConfigInput
                  label="最低密度 (株/m²)"
                  value={densityConfig.min}
                  onChange={(v) => setDensityConfig(c => ({ ...c, min: v }))}
                  color="earth"
                />
                <ConfigInput
                  label="推荐密度 (株/m²)"
                  value={densityConfig.recommended}
                  onChange={(v) => setDensityConfig(c => ({ ...c, recommended: v }))}
                  color="forest"
                />
                <ConfigInput
                  label="最高密度 (株/m²)"
                  value={densityConfig.max}
                  onChange={(v) => setDensityConfig(c => ({ ...c, max: v }))}
                  color="earth"
                />
              </div>

              {/* 密度范围可视化条 */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs text-earth-500 mb-2">
                  <span>30</span>
                  <span>40</span>
                  <span>45</span>
                  <span>50</span>
                  <span>60</span>
                </div>
                <div className="relative h-6 bg-earth-100 rounded-full overflow-hidden">
                  <div
                    className="absolute top-0 h-full bg-forest-200/60"
                    style={{
                      left: `${((densityConfig.min - 30) / 30) * 100}%`,
                      width: `${((densityConfig.max - densityConfig.min) / 30) * 100}%`,
                    }}
                  />
                  <div
                    className="absolute top-0 h-full w-1 bg-forest-600"
                    style={{ left: `${((densityConfig.recommended - 30) / 30) * 100}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className="text-earth-500">适宜范围：{densityConfig.min} - {densityConfig.max} 株/m²</span>
                  <span className="text-forest-600 font-medium">推荐值：{densityConfig.recommended} 株/m²</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setShowTransplantModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-forest-gradient text-white rounded-lg shadow-soft hover:shadow-lg transition-all hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          <span>新增移栽记录</span>
        </button>
        <button
          onClick={() => setShowFertilizerModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-earth-gradient text-white rounded-lg shadow-soft hover:shadow-lg transition-all hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          <span>新增施肥记录</span>
        </button>
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 移栽密度分布图 */}
        <div className="bg-white rounded-xl shadow-card border border-earth-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-earth-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-forest-100 flex items-center justify-center text-forest-600">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-earth-800">移栽密度分布图</h3>
                <p className="text-xs text-earth-500">各参地移栽密度对比</p>
              </div>
            </div>
          </div>
          <div className="p-4 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={densityChartData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1e6d7" />
                <XAxis dataKey="参地" tick={{ fontSize: 12, fill: '#6d3c2d' }} />
                <YAxis domain={[30, 60]} tick={{ fontSize: 12, fill: '#6d3c2d' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e1c9ab',
                    borderRadius: '8px',
                    fontSize: '13px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="密度" fill="#549341" radius={[4, 4, 0, 0]} name="实际密度" />
                <Bar dataKey="推荐范围" fill="#e1c9ab" radius={[4, 4, 0, 0]} name="推荐密度" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 农家肥用量统计饼图 */}
        <div className="bg-white rounded-xl shadow-card border border-earth-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-earth-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-earth-100 flex items-center justify-center text-earth-600">
                <PieIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-earth-800">农家肥用量统计</h3>
                <p className="text-xs text-earth-500">按肥料类型统计用量</p>
              </div>
            </div>
          </div>
          <div className="p-4 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={fertilizerPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name.slice(0, 6)} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#b47344', strokeWidth: 1 }}
                >
                  {fertilizerPieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`${value.toLocaleString()} kg`, '用量']}
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e1c9ab',
                    borderRadius: '8px',
                    fontSize: '13px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 移栽记录表格 */}
      <div className="bg-white rounded-xl shadow-card border border-earth-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-earth-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-forest-100 flex items-center justify-center text-forest-600">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-earth-800">移栽记录</h3>
              <p className="text-xs text-earth-500">共 {transplantRecords.length} 条记录</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-earth-50">
              <tr>
                <Th>参地名称</Th>
                <Th>移栽日期</Th>
                <Th>苗龄</Th>
                <Th>密度(株/m²)</Th>
                <Th>总株数</Th>
                <Th>备注</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-100">
              {transplantRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-earth-400">暂无移栽记录</td>
                </tr>
              ) : (
                transplantRecords.map(record => (
                  <tr key={record.id} className="hover:bg-earth-50/50 transition-colors">
                    <Td className="font-medium text-earth-800">
                      <div className="flex items-center gap-2">
                        <Leaf className="w-4 h-4 text-forest-500" />
                        {getSiteNameById(record.siteId)}
                      </div>
                    </Td>
                    <Td>{record.transplantDate}</Td>
                    <Td>
                      <span className={cn(
                        'px-2.5 py-1 rounded-full text-xs font-medium',
                        record.seedlingAge === '二年生'
                          ? 'bg-forest-100 text-forest-700'
                          : 'bg-earth-100 text-earth-700'
                      )}>
                        {record.seedlingAge}
                      </span>
                    </Td>
                    <Td>
                      <DensityBadge density={record.densityPerSqm} config={densityConfig} />
                    </Td>
                    <Td className="text-earth-700 font-mono">{record.totalPlants.toLocaleString()}</Td>
                    <Td className="text-earth-500 text-sm max-w-[200px] truncate">{record.notes || '-'}</Td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 农家肥施用记录表格 */}
      <div className="bg-white rounded-xl shadow-card border border-earth-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-earth-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-earth-100 flex items-center justify-center text-earth-600">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-earth-800">农家肥施用记录</h3>
              <p className="text-xs text-earth-500">共 {fertilizerRecords.length} 条记录</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-earth-50">
              <tr>
                <Th>参地名称</Th>
                <Th>施肥日期</Th>
                <Th>肥料类型</Th>
                <Th>用量(kg)</Th>
                <Th>施用方法</Th>
                <Th>备注</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-100">
              {fertilizerRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-earth-400">暂无施肥记录</td>
                </tr>
              ) : (
                fertilizerRecords.map(record => (
                  <tr key={record.id} className="hover:bg-earth-50/50 transition-colors">
                    <Td className="font-medium text-earth-800">
                      <div className="flex items-center gap-2">
                        <Leaf className="w-4 h-4 text-earth-500" />
                        {getSiteNameById(record.siteId)}
                      </div>
                    </Td>
                    <Td>{record.applyDate}</Td>
                    <Td>
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                        {record.fertilizerType}
                      </span>
                    </Td>
                    <Td className="text-earth-700 font-mono">{record.amountKg.toLocaleString()}</Td>
                    <Td>
                      <span className="px-2 py-1 rounded text-xs bg-forest-50 text-forest-600 border border-forest-200">
                        {record.method}
                      </span>
                    </Td>
                    <Td className="text-earth-500 text-sm max-w-[200px] truncate">{record.notes || '-'}</Td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 新增移栽记录弹窗 */}
      {showTransplantModal && (
        <Modal
          title="新增移栽记录"
          icon={<Sprout className="w-5 h-5" />}
          onClose={() => setShowTransplantModal(false)}
          onConfirm={handleAddTransplant}
        >
          <div className="space-y-4">
            <FormField label="参地名称" required>
              <select
                value={transplantForm.siteId}
                onChange={e => setTransplantForm(f => ({ ...f, siteId: e.target.value }))}
                className="form-input"
              >
                <option value="">请选择参地</option>
                {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="移栽日期" required>
                <input
                  type="date"
                  value={transplantForm.transplantDate}
                  onChange={e => setTransplantForm(f => ({ ...f, transplantDate: e.target.value }))}
                  className="form-input"
                />
              </FormField>
              <FormField label="苗龄" required>
                <select
                  value={transplantForm.seedlingAge}
                  onChange={e => setTransplantForm(f => ({ ...f, seedlingAge: e.target.value }))}
                  className="form-input"
                >
                  <option value="一年苗">一年苗</option>
                  <option value="二年生">二年生</option>
                  <option value="三年生">三年生</option>
                </select>
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="密度 (株/m²)" required>
                <input
                  type="number"
                  value={transplantForm.densityPerSqm}
                  onChange={e => setTransplantForm(f => ({ ...f, densityPerSqm: Number(e.target.value) }))}
                  className="form-input"
                  min={30}
                  max={60}
                />
              </FormField>
              <FormField label="总株数" required>
                <input
                  type="number"
                  value={transplantForm.totalPlants}
                  onChange={e => setTransplantForm(f => ({ ...f, totalPlants: Number(e.target.value) }))}
                  className="form-input"
                  min={0}
                />
              </FormField>
            </div>
            <FormField label="备注">
              <textarea
                value={transplantForm.notes}
                onChange={e => setTransplantForm(f => ({ ...f, notes: e.target.value }))}
                className="form-input min-h-[80px] resize-none"
                placeholder="请输入备注信息..."
              />
            </FormField>
          </div>
        </Modal>
      )}

      {/* 新增施肥记录弹窗 */}
      {showFertilizerModal && (
        <Modal
          title="新增施肥记录"
          icon={<Droplets className="w-5 h-5" />}
          onClose={() => setShowFertilizerModal(false)}
          onConfirm={handleAddFertilizer}
        >
          <div className="space-y-4">
            <FormField label="参地名称" required>
              <select
                value={fertilizerForm.siteId}
                onChange={e => setFertilizerForm(f => ({ ...f, siteId: e.target.value }))}
                className="form-input"
              >
                <option value="">请选择参地</option>
                {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </FormField>
            <FormField label="关联移栽记录">
              <select
                value={fertilizerForm.transplantId}
                onChange={e => setFertilizerForm(f => ({ ...f, transplantId: e.target.value }))}
                className="form-input"
              >
                <option value="">请选择移栽记录（可选）</option>
                {transplantRecords.map(t => (
                  <option key={t.id} value={t.id}>
                    {getSiteNameById(t.siteId)} - {t.transplantDate}
                  </option>
                ))}
              </select>
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="施肥日期" required>
                <input
                  type="date"
                  value={fertilizerForm.applyDate}
                  onChange={e => setFertilizerForm(f => ({ ...f, applyDate: e.target.value }))}
                  className="form-input"
                />
              </FormField>
              <FormField label="施用方法" required>
                <select
                  value={fertilizerForm.method}
                  onChange={e => setFertilizerForm(f => ({ ...f, method: e.target.value }))}
                  className="form-input"
                >
                  <option value="穴施">穴施</option>
                  <option value="条施">条施</option>
                  <option value="撒施后覆土">撒施后覆土</option>
                  <option value="追施">追施</option>
                </select>
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="肥料类型" required>
                <select
                  value={fertilizerForm.fertilizerType}
                  onChange={e => setFertilizerForm(f => ({ ...f, fertilizerType: e.target.value }))}
                  className="form-input"
                >
                  <option value="腐熟农家肥（鹿粪）">腐熟农家肥（鹿粪）</option>
                  <option value="腐熟农家肥（猪粪+秸秆）">腐熟农家肥（猪粪+秸秆）</option>
                  <option value="腐熟农家肥（鸡粪）">腐熟农家肥（鸡粪）</option>
                  <option value="腐熟农家肥（牛厩肥）">腐熟农家肥（牛厩肥）</option>
                  <option value="腐殖质土+饼肥">腐殖质土+饼肥</option>
                  <option value="其他农家肥">其他农家肥</option>
                </select>
              </FormField>
              <FormField label="用量 (kg)" required>
                <input
                  type="number"
                  value={fertilizerForm.amountKg}
                  onChange={e => setFertilizerForm(f => ({ ...f, amountKg: Number(e.target.value) }))}
                  className="form-input"
                  min={0}
                />
              </FormField>
            </div>
            <FormField label="备注">
              <textarea
                value={fertilizerForm.notes}
                onChange={e => setFertilizerForm(f => ({ ...f, notes: e.target.value }))}
                className="form-input min-h-[80px] resize-none"
                placeholder="请输入备注信息..."
              />
            </FormField>
          </div>
        </Modal>
      )}

      <style>{`
        .form-input {
          width: 100%;
          padding: 0.625rem 0.875rem;
          border: 1px solid #e1c9ab;
          border-radius: 0.5rem;
          background-color: #fff;
          font-size: 0.875rem;
          color: #5a3227;
          transition: all 0.2s;
          outline: none;
        }
        .form-input:focus {
          border-color: #549341;
          box-shadow: 0 0 0 3px rgba(84, 147, 65, 0.1);
        }
        .form-input::placeholder {
          color: #cfa778;
        }
      `}</style>
    </div>
  );
}

/* ---------------- 子组件 ---------------- */

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: string;
  color: 'forest' | 'earth';
}

function StatCard({ icon, label, value, trend, color }: StatCardProps) {
  return (
    <div className={cn(
      'bg-white rounded-xl shadow-card border overflow-hidden',
      color === 'forest' ? 'border-forest-100' : 'border-earth-100'
    )}>
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center',
            color === 'forest' ? 'bg-forest-100 text-forest-600' : 'bg-earth-100 text-earth-600'
          )}>
            {icon}
          </div>
        </div>
        <div className="mt-4">
          <p className="text-sm text-earth-500">{label}</p>
          <p className={cn(
            'text-2xl font-bold mt-1',
            color === 'forest' ? 'text-forest-700' : 'text-earth-700'
          )}>
            {value}
          </p>
          <p className="text-xs text-earth-400 mt-1">{trend}</p>
        </div>
      </div>
    </div>
  );
}

interface DensityRangeItemProps {
  label: string;
  value: string;
  desc: string;
  status: string;
  highlight?: boolean;
}

function DensityRangeItem({ label, value, desc, status, highlight }: DensityRangeItemProps) {
  return (
    <div className={cn(
      'flex items-center justify-between p-3 rounded-lg border',
      highlight ? 'bg-forest-50 border-forest-200' : 'bg-white border-earth-100'
    )}>
      <div>
        <div className="flex items-center gap-2">
          <span className={cn(
            'text-sm font-medium',
            highlight ? 'text-forest-700' : 'text-earth-700'
          )}>
            {label}
          </span>
          <span className={cn(
            'px-2 py-0.5 rounded-full text-[10px] font-medium',
            highlight
              ? 'bg-forest-200 text-forest-700'
              : status === '上限' ? 'bg-amber-100 text-amber-700' : 'bg-earth-100 text-earth-600'
          )}>
            {status}
          </span>
        </div>
        <p className="text-xs text-earth-500 mt-1">{desc}</p>
      </div>
      <span className={cn(
        'text-lg font-bold',
        highlight ? 'text-forest-600' : 'text-earth-600'
      )}>
        {value}
      </span>
    </div>
  );
}

interface ConfigInputProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  color: 'forest' | 'earth';
}

function ConfigInput({ label, value, onChange, color }: ConfigInputProps) {
  return (
    <div>
      <label className="block text-sm text-earth-600 mb-2">{label}</label>
      <div className="relative">
        <input
          type="number"
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className={cn(
            'w-full px-4 py-3 rounded-lg border-2 text-lg font-semibold text-center focus:outline-none transition-all',
            color === 'forest'
              ? 'border-forest-200 text-forest-700 focus:border-forest-400 focus:ring-2 focus:ring-forest-100'
              : 'border-earth-200 text-earth-700 focus:border-earth-400 focus:ring-2 focus:ring-earth-100'
          )}
        />
      </div>
      <input
        type="range"
        min={30}
        max={60}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full mt-3 accent-forest-500"
      />
    </div>
  );
}

function DensityBadge({ density, config }: { density: number; config: { min: number; max: number; recommended: number } }) {
  let status: 'low' | 'normal' | 'high' = 'normal';
  if (density < config.min) status = 'low';
  else if (density > config.max) status = 'high';

  const styles = {
    low: 'bg-amber-100 text-amber-700 border-amber-200',
    normal: 'bg-forest-100 text-forest-700 border-forest-200',
    high: 'bg-red-100 text-red-700 border-red-200',
  };

  const labels = {
    low: '偏低',
    normal: '适宜',
    high: '偏高',
  };

  return (
    <div className="flex items-center gap-2">
      <span className={cn(
        'px-3 py-1 rounded-full text-sm font-semibold border',
        styles[status]
      )}>
        {density}
      </span>
      <span className={cn('text-xs', {
        'text-amber-600': status === 'low',
        'text-forest-600': status === 'normal',
        'text-red-600': status === 'high',
      })}>
        {labels[status]}
      </span>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-6 py-3 text-left text-xs font-semibold text-earth-600 uppercase tracking-wider whitespace-nowrap">
      {children}
    </th>
  );
}

function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn('px-6 py-4 text-sm text-earth-700 whitespace-nowrap', className)}>{children}</td>;
}

interface ModalProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  onClose: () => void;
  onConfirm: () => void;
}

function Modal({ title, icon, children, onClose, onConfirm }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="bg-forest-gradient px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center text-white">
              {icon}
            </div>
            <h3 className="text-white font-semibold text-lg">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            ✕
          </button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {children}
        </div>
        <div className="px-6 py-4 bg-earth-50 border-t border-earth-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg text-earth-600 hover:bg-earth-100 transition-colors text-sm font-medium"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2 rounded-lg bg-forest-gradient text-white text-sm font-medium shadow-soft hover:shadow-lg transition-all"
          >
            确认添加
          </button>
        </div>
      </div>
    </div>
  );
}

interface FormFieldProps {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}

function FormField({ label, children, required }: FormFieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-earth-700 mb-1.5">
        {label}
        {required && <span className="text-ginseng-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
