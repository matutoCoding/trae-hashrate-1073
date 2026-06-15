import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Area, AreaChart
} from 'recharts';
import {
  Scale, Package, User, Phone, TrendingUp, Calendar,
  ChevronDown, ChevronUp, CheckCircle, Truck, CircleDollarSign,
  Clock, MapPin, Building2, ArrowRight, Hash
} from 'lucide-react';
import { useGinsengStore } from '@/store';
import { cn } from '@/lib/utils';
import type { SalesOrder, OrderStatus } from '@/types';

const statusConfig: Record<OrderStatus, { label: string; color: string; bg: string; border: string; icon: typeof Clock }> = {
  '待过磅': { label: '待过磅', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', icon: Clock },
  '已过磅': { label: '已过磅', color: 'text-sky-700', bg: 'bg-sky-50', border: 'border-sky-200', icon: Scale },
  '已发货': { label: '已发货', color: 'text-violet-700', bg: 'bg-violet-50', border: 'border-violet-200', icon: Truck },
  '已完成': { label: '已完成', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', icon: CheckCircle },
};

function formatMoney(n: number): string {
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 0 });
}

function PendingOrderCard({
  order,
  customerName,
  onWeigh,
  isExpanded,
  onToggle,
}: {
  order: SalesOrder;
  customerName: string;
  onWeigh: (data: { grossWeight: number; tareWeight: number; netWeight: number; weigher: string; weighDate: string }) => void;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const [grossWeight, setGrossWeight] = useState<string>('');
  const [tareWeight, setTareWeight] = useState<string>('');
  const [weigher, setWeigher] = useState<string>('');
  const [weighDate, setWeighDate] = useState<string>(new Date().toISOString().slice(0, 10));

  const grossNum = parseFloat(grossWeight) || 0;
  const tareNum = parseFloat(tareWeight) || 0;
  const netWeight = Math.max(0, grossNum - tareNum);

  const handleConfirm = () => {
    if (grossNum <= 0 || tareNum < 0 || netWeight <= 0 || !weigher.trim()) return;
    onWeigh({
      grossWeight: grossNum,
      tareWeight: tareNum,
      netWeight,
      weigher: weigher.trim(),
      weighDate,
    });
    setGrossWeight('');
    setTareWeight('');
    setWeigher('');
  };

  return (
    <div className="rounded-xl bg-white border border-earth-100 shadow-card overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-earth-500 flex items-center justify-center shadow-md">
              <Package size={20} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-earth-800">{order.orderNo}</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
                  <Clock size={10} />
                  待过磅
                </span>
              </div>
              <div className="text-xs text-earth-500 mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <Building2 size={10} />
                  {customerName}
                </span>
                <span className="mx-1.5">·</span>
                <span>{order.orderDate}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-earth-500">订单金额</div>
            <div className="text-lg font-bold text-ginseng-600 font-mono">¥{formatMoney(order.totalAmount)}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4 p-3 rounded-lg bg-gradient-to-r from-earth-50 to-amber-50/50 border border-earth-100">
          <div>
            <div className="text-xs text-earth-500 mb-1">产品名称</div>
            <div className="text-sm font-medium text-earth-800">{order.productName}</div>
          </div>
          <div>
            <div className="text-xs text-earth-500 mb-1">数量(kg)</div>
            <div className="text-sm font-medium text-earth-800 font-mono">{order.weightKg}</div>
          </div>
          <div>
            <div className="text-xs text-earth-500 mb-1">单价(元/kg)</div>
            <div className="text-sm font-medium text-earth-800 font-mono">{formatMoney(order.unitPrice)}</div>
          </div>
        </div>

        <button
          onClick={onToggle}
          className="w-full group relative overflow-hidden rounded-xl py-3 px-5 font-semibold text-white shadow-lg transition-all hover:shadow-xl active:scale-[0.98]"
          style={{
            backgroundImage: 'linear-gradient(135deg, #6d3c2d 0%, #854831 40%, #a05e3a 100%)',
          }}
        >
          <span className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform" />
          <span className="relative flex items-center justify-center gap-2">
            <Scale size={18} />
            立即过磅
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </span>
        </button>
      </div>

      {isExpanded && (
        <div className="border-t border-earth-100 bg-gradient-to-b from-amber-50/30 to-white p-5">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg bg-earth-100 flex items-center justify-center">
              <Scale size={14} className="text-earth-600" />
            </div>
            <h4 className="font-semibold text-earth-800">过磅信息录入</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            <div className="relative rounded-xl border-2 border-dashed border-ginseng-200 bg-ginseng-50/50 p-5 text-center">
              <div className="text-xs text-ginseng-600 mb-2 font-medium">毛重 (kg)</div>
              <input
                type="number"
                value={grossWeight}
                onChange={e => setGrossWeight(e.target.value)}
                placeholder="0.00"
                className="w-full bg-transparent text-center text-3xl font-bold text-ginseng-700 font-mono focus:outline-none placeholder-ginseng-300"
                step="0.1"
              />
            </div>
            <div className="relative rounded-xl border-2 border-dashed border-amber-200 bg-amber-50/50 p-5 text-center">
              <div className="text-xs text-amber-600 mb-2 font-medium">皮重 (kg)</div>
              <input
                type="number"
                value={tareWeight}
                onChange={e => setTareWeight(e.target.value)}
                placeholder="0.00"
                className="w-full bg-transparent text-center text-3xl font-bold text-amber-700 font-mono focus:outline-none placeholder-amber-300"
                step="0.1"
              />
            </div>
            <div className="relative rounded-xl border-2 border-solid border-emerald-300 bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-5 text-center shadow-inner">
              <div className="text-xs text-emerald-600 mb-2 font-medium">净重 (kg)</div>
              <div className="text-3xl font-bold text-emerald-700 font-mono">
                {netWeight.toFixed(1)}
              </div>
              {netWeight > 0 && (
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md">
                  <CheckCircle size={14} />
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <div>
              <label className="block text-xs font-medium text-earth-600 mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <User size={11} />
                  过磅员
                </span>
              </label>
              <input
                type="text"
                value={weigher}
                onChange={e => setWeigher(e.target.value)}
                placeholder="请输入过磅员姓名"
                className="w-full px-3.5 py-2.5 rounded-lg border border-earth-200 text-sm text-earth-800 placeholder-earth-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-earth-600 mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <Calendar size={11} />
                  过磅日期
                </span>
              </label>
              <input
                type="date"
                value={weighDate}
                onChange={e => setWeighDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-earth-200 text-sm text-earth-800 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              onClick={onToggle}
              className="px-5 py-2.5 rounded-lg text-sm font-medium text-earth-600 bg-earth-50 hover:bg-earth-100 border border-earth-200 transition"
            >
              取消
            </button>
            <button
              onClick={handleConfirm}
              disabled={netWeight <= 0 || !weigher.trim()}
              className={cn(
                'px-6 py-2.5 rounded-lg text-sm font-semibold text-white shadow-md transition-all',
                netWeight > 0 && weigher.trim()
                  ? 'bg-gradient-to-r from-earth-600 to-amber-600 hover:from-earth-700 hover:to-amber-700 active:scale-[0.98]'
                  : 'bg-earth-300 cursor-not-allowed'
              )}
            >
              <span className="flex items-center gap-1.5">
                <CheckCircle size={15} />
                确认过磅
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Sales() {
  const { salesOrders, customers, monthlySales, getCustomerNameById, updateSalesOrder } = useGinsengStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const pendingOrders = salesOrders.filter(o => o.status === '待过磅');

  const handleWeigh = (orderId: string, data: {
    grossWeight: number; tareWeight: number; netWeight: number; weigher: string; weighDate: string;
  }) => {
    updateSalesOrder(orderId, {
      status: '已过磅',
      grossWeight: data.grossWeight,
      tareWeight: data.tareWeight,
      netWeight: data.netWeight,
      weigher: data.weigher,
      weighDate: data.weighDate,
    });
    setExpandedId(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                <Clock size={16} className="text-amber-600" />
              </div>
              <h2 className="font-semibold text-earth-800">待过磅订单</h2>
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-xs font-medium">
                {pendingOrders.length}
              </span>
            </div>
            {pendingOrders.length === 0 ? (
              <div className="rounded-xl bg-white border border-dashed border-earth-200 p-10 text-center">
                <CheckCircle size={40} className="text-emerald-400 mx-auto mb-3" />
                <div className="text-earth-600 font-medium">所有订单均已过磅</div>
                <div className="text-xs text-earth-400 mt-1">暂无待处理的过磅任务</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {pendingOrders.map(order => (
                  <PendingOrderCard
                    key={order.id}
                    order={order}
                    customerName={getCustomerNameById(order.customerId)}
                    isExpanded={expandedId === order.id}
                    onToggle={() => setExpandedId(expandedId === order.id ? null : order.id)}
                    onWeigh={(data) => handleWeigh(order.id, data)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl bg-white border border-earth-100 shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-earth-100 bg-gradient-to-r from-earth-50 to-amber-50/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-earth-100 flex items-center justify-center">
                  <CircleDollarSign size={16} className="text-earth-600" />
                </div>
                <h2 className="font-semibold text-earth-800">订单流水</h2>
              </div>
              <span className="text-xs text-earth-500">共 {salesOrders.length} 条记录</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-earth-500 bg-earth-50/50">
                    <th className="px-5 py-3 font-medium">订单号</th>
                    <th className="px-5 py-3 font-medium">客户名</th>
                    <th className="px-5 py-3 font-medium">产品名</th>
                    <th className="px-5 py-3 font-medium text-right">数量(kg)</th>
                    <th className="px-5 py-3 font-medium text-right">单价(元)</th>
                    <th className="px-5 py-3 font-medium text-right">总金额</th>
                    <th className="px-5 py-3 font-medium">状态</th>
                    <th className="px-5 py-3 font-medium">过磅日期</th>
                  </tr>
                </thead>
                <tbody>
                  {salesOrders.map((o: SalesOrder) => {
                    const sc = statusConfig[o.status];
                    const StatusIcon = sc.icon;
                    return (
                      <tr key={o.id} className="border-b border-earth-50 last:border-0 hover:bg-amber-50/30 transition">
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1 font-mono text-earth-700">
                            <Hash size={12} className="text-earth-400" />
                            {o.orderNo}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-earth-700">{getCustomerNameById(o.customerId)}</td>
                        <td className="px-5 py-3.5 text-earth-700 max-w-[160px] truncate">{o.productName}</td>
                        <td className="px-5 py-3.5 text-right font-mono text-earth-800">{o.weightKg}</td>
                        <td className="px-5 py-3.5 text-right font-mono text-earth-700">{formatMoney(o.unitPrice)}</td>
                        <td className="px-5 py-3.5 text-right">
                          <span className="font-mono font-semibold text-ginseng-600">
                            ¥{formatMoney(o.totalAmount)}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={cn(
                            'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border',
                            sc.bg, sc.color, sc.border
                          )}>
                            <StatusIcon size={11} />
                            {sc.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-earth-500 whitespace-nowrap">
                          {o.weighDate || '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl bg-white border border-earth-100 shadow-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-earth-500 to-amber-500 flex items-center justify-center">
                <TrendingUp size={16} className="text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-earth-800">销售趋势</h2>
                <p className="text-xs text-earth-500">月度销售额统计</p>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlySales} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#b47344" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#b47344" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1e6d7" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#854831' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#854831' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${(v / 10000).toFixed(0)}万`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e1c9ab',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(value: number) => [`¥${formatMoney(value)}`, '销售额']}
                  />
                  <Area
                    type="monotone"
                    dataKey="销售额"
                    stroke="#a05e3a"
                    strokeWidth={2.5}
                    fill="url(#salesGradient)"
                    dot={{ fill: '#a05e3a', r: 3, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-earth-100">
              <div className="rounded-lg bg-gradient-to-br from-earth-50 to-earth-100/50 p-3">
                <div className="text-xs text-earth-600 mb-1">本月销售额</div>
                <div className="text-lg font-bold text-earth-700 font-mono">
                  ¥{formatMoney(monthlySales[9]?.销售额 || 0)}
                </div>
              </div>
              <div className="rounded-lg bg-gradient-to-br from-amber-50 to-amber-100/50 p-3">
                <div className="text-xs text-amber-700 mb-1">累计销售额</div>
                <div className="text-lg font-bold text-amber-700 font-mono">
                  ¥{formatMoney(monthlySales.reduce((s, m) => s + m.销售额, 0))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-earth-100 shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-earth-100 bg-gradient-to-r from-earth-50 to-amber-50/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-earth-100 flex items-center justify-center">
                    <Building2 size={16} className="text-earth-600" />
                  </div>
                  <h2 className="font-semibold text-earth-800">客户管理</h2>
                </div>
                <span className="text-xs text-earth-500">{customers.length} 家</span>
              </div>
            </div>
            <div className="p-4 space-y-3 max-h-[480px] overflow-y-auto">
              {customers.map(c => (
                <div
                  key={c.id}
                  className="group rounded-xl border border-earth-100 p-4 transition-all hover:border-amber-300 hover:shadow-soft hover:bg-gradient-to-r hover:from-white hover:to-amber-50/40"
                >
                  <div className="flex items-start justify-between mb-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-earth-400 to-amber-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                        {c.name.slice(0, 1)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-earth-800 truncate">{c.name}</div>
                        <div className="text-xs text-earth-500 truncate">
                          <span className="inline-flex items-center gap-1">
                            <User size={10} />
                            {c.contact}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-earth-500 mb-3">
                    <span className="inline-flex items-center gap-1">
                      <Phone size={10} className="text-earth-400" />
                      <span className="font-mono">{c.phone}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2.5 border-t border-dashed border-earth-100">
                    <span className="text-xs text-earth-500">历史采购总额</span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-ginseng-600 font-mono">
                      <CircleDollarSign size={13} />
                      ¥{formatMoney(c.totalPurchases || 0)}
                    </span>
                  </div>
                  <div className="mt-2 h-1 rounded-full bg-earth-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-ginseng-400 via-amber-400 to-earth-400"
                      style={{
                        width: `${Math.min(100, ((c.totalPurchases || 0) / 3000000) * 100)}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
