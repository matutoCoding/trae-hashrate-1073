import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import SiteSelection from "@/pages/SiteSelection";
import Sowing from "@/pages/Sowing";
import Transplant from "@/pages/Transplant";
import Shading from "@/pages/Shading";
import Harvest from "@/pages/Harvest";
import Processing from "@/pages/Processing";
import Sales from "@/pages/Sales";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route element={<Layout title="🏔️ 首页仪表盘" subtitle="长白山参场全流程数字化管理中心" />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>

        <Route element={<Layout title="🌲 参地选址" subtitle="林下参地建档与环境监测" />}>
          <Route path="/site-selection" element={<SiteSelection />} />
        </Route>

        <Route element={<Layout title="🌱 播种育苗" subtitle="参籽催芽点播作业管理" />}>
          <Route path="/sowing" element={<Sowing />} />
        </Route>

        <Route element={<Layout title="🪴 移栽栽植" subtitle="二年生移栽密度与农家肥管理" />}>
          <Route path="/transplant" element={<Transplant />} />
        </Route>

        <Route element={<Layout title="⛅ 参棚遮阴" subtitle="透光度调节与设备管理" />}>
          <Route path="/shading" element={<Shading />} />
        </Route>

        <Route element={<Layout title="🍂 采收起参" subtitle="病害防治 · 起参点数 · 鲜参分等" />}>
          <Route path="/harvest" element={<Harvest />} />
        </Route>

        <Route element={<Layout title="🏭 加工烘晒" subtitle="红参蒸制 · 生晒摊晾 · 参须芦头分拣" />}>
          <Route path="/processing" element={<Processing />} />
        </Route>

        <Route element={<Layout title="💰 销售交易" subtitle="人参交易过磅与订单管理" />}>
          <Route path="/sales" element={<Sales />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
