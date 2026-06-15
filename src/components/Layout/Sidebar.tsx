import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, MapPin, Sprout, Shovel, CloudSun,
  Scissors, Factory, Handshake, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

const menuItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: '首页概览', emoji: '📊' },
  { path: '/site-selection', icon: MapPin, label: '参地选址', emoji: '🌲' },
  { path: '/sowing', icon: Sprout, label: '播种育苗', emoji: '🌱' },
  { path: '/transplant', icon: Shovel, label: '移栽栽植', emoji: '🪴' },
  { path: '/shading', icon: CloudSun, label: '参棚遮阴', emoji: '⛅' },
  { path: '/harvest', icon: Scissors, label: '采收起参', emoji: '🍂' },
  { path: '/processing', icon: Factory, label: '加工烘晒', emoji: '🏭' },
  { path: '/sales', icon: Handshake, label: '销售交易', emoji: '💰' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 h-screen bg-forest-gradient text-white flex flex-col fixed left-0 top-0 shadow-xl z-20">
      <div className="h-16 px-6 flex items-center border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl">
            🌿
          </div>
          <div>
            <h1 className="font-serif font-bold text-lg leading-tight">长白山参场</h1>
            <p className="text-[10px] text-forest-100/80 tracking-wider">GINSENG MANAGEMENT</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-4 px-3 overflow-y-auto scrollbar-thin scrollbar-thumb-white/20">
        <div className="px-3 pb-2 text-[11px] uppercase tracking-widest text-forest-100/50 font-medium">
          生产管理模块
        </div>
        <ul className="space-y-1">
          {menuItems.map(item => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group',
                  isActive
                    ? 'bg-white/20 text-white shadow-inner'
                    : 'text-forest-100/80 hover:bg-white/10 hover:text-white'
                )}
              >
                <span className="text-lg flex-shrink-0 w-6 text-center">{item.emoji}</span>
                <span className="flex-1 font-medium">{item.label}</span>
                <ChevronRight className={cn(
                  'w-4 h-4 flex-shrink-0 transition-transform',
                  'opacity-0 group-hover:opacity-50 translate-x-[-4px] group-hover:translate-x-0'
                )} />
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="mt-6 px-3 py-3 rounded-xl bg-earth-gradient/30 border border-white/10 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-amber-400 text-lg">🍯</span>
            <span className="text-xs font-bold text-amber-200">生产周期提示</span>
          </div>
          <p className="text-[11px] text-forest-100/70 leading-relaxed">
            当前正值秋季采收起参的关键时期，请关注各参地成熟度，及时组织采收加工。
          </p>
        </div>
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-500/30 border-2 border-amber-400/50 flex items-center justify-center text-amber-200 font-bold">
            场
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold truncate">王场长</div>
            <div className="text-[10px] text-forest-100/60">管理员 · 在线</div>
          </div>
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        </div>
      </div>
    </aside>
  );
}
