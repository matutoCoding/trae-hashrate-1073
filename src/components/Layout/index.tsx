import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

interface Props {
  title: string;
  subtitle?: string;
}

export default function Layout({ title, subtitle }: Props) {
  return (
    <div className="min-h-screen bg-earth-50/50 font-sans">
      <Sidebar />
      <div className="ml-64 min-h-screen flex flex-col">
        <Header title={title} subtitle={subtitle} />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
