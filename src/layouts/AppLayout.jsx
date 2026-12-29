import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useProjects } from '../context/ProjectContext';
import { Menu, Building2 } from 'lucide-react';

export default function AppLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { activeProject } = useProjects();

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-50 text-slate-800">
      {/* Sidebar */}
      <Sidebar
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        {/* Mobile & Tablet top bar with hamburger menu */}
        <header className="lg:hidden flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-[#0D1629] text-white border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 active:bg-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-amber-500 text-slate-900 font-bold flex items-center justify-center text-xs shrink-0">
                B
              </div>
              <span className="font-semibold text-sm truncate">My Billing App</span>
            </div>
          </div>

          {activeProject ? (
            <div className="flex items-center gap-1.5 rounded-full bg-[#16203a] px-2.5 py-1 text-xs text-slate-200 max-w-[48%] shrink-0">
              <Building2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="truncate font-medium">{activeProject.name}</span>
            </div>
          ) : (
            <div className="text-[11px] text-slate-400 shrink-0 hidden xs:block">
              Construction Billing
            </div>
          )}
        </header>

        {/* Dynamic page content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-slate-50 min-h-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
