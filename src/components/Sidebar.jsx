import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { logoutUser } from "../services/authService";
import { useProjects } from "../context/ProjectContext";
import CreateProjectModal from "../modules/projects/CreateProjectModal";
import {
  LayoutDashboard, FolderKanban, Box, ChevronDown, ChevronRight, Settings,
  LogOutIcon, ShieldCheck, Plus, Warehouse, Tags, Scale, X, Lock, Building2,
  HardHat, Users, CalendarCheck, Wallet, Truck, Package, Store, FileText, BookOpen,
} from "lucide-react";

// Shown only after a project is selected.
// To add a module later: add an entry here + a route in App.jsx.
const PROJECT_MODULES = [
  {
    key: "labour", title: "Labourer Management", icon: HardHat, color: "text-amber-400",
    links: [
      { to: "labourers", label: "Labourers", icon: Users },
      { to: "attendance", label: "Attendance", icon: CalendarCheck },
      { to: "wages", label: "Wages & Payments", icon: Wallet },
    ],
  },
  {
    key: "procurement", title: "Procurement", icon: Truck, color: "text-teal-400",
    links: [
      { to: "materials", label: "Materials", icon: Package },
      { to: "purchase-orders", label: "Orders & Delivery", icon: FileText },
      { to: "suppliers", label: "Suppliers", icon: Store },
    ],
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { activeProject } = useProjects();
  const [creating, setCreating] = React.useState(false);
  const [itemsOpen, setItemsOpen] = React.useState(false);
  const [openGroups, setOpenGroups] = React.useState({ labour: true, procurement: true });

  const currentUser = React.useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const onItemRoute = ["item", "godown", "categor", "unit"].some((p) =>
    location.pathname.startsWith(`/app/home/${p}`)
  );
  React.useEffect(() => { if (onItemRoute) setItemsOpen(true); }, [onItemRoute]);

  const navItemClass = (isActive) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer ${
      isActive ? "bg-[#303F79] text-white font-semibold shadow-sm" : "text-slate-300 hover:bg-[#16203a] hover:text-white"
    }`;
  const subNavItemClass = (isActive) =>
    `flex items-center gap-2.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
      isActive ? "bg-[#303F79] text-white font-semibold" : "text-slate-400 hover:text-white hover:bg-[#1b2645]"
    }`;
  const groupBtn = "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-[#16203a] hover:text-white transition-colors";
  const Chevron = ({ open }) => open
    ? <ChevronDown className="w-4 h-4 text-slate-400" />
    : <ChevronRight className="w-4 h-4 text-slate-400" />;

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {isOpen && <div onClick={onClose} className="fixed inset-0 z-40 bg-black/60 lg:hidden backdrop-blur-xs" />}

      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 w-[82vw] max-w-[288px] lg:w-64 xl:w-72 bg-[#0D1629] text-slate-200 flex flex-col border-r border-[#1e2a4a] transition-transform duration-200 ease-in-out shrink-0 select-none ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Business profile */}
        <div className="p-4 border-b border-[#1b2542] flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-amber-500 text-slate-900 font-bold flex items-center justify-center text-base shrink-0 shadow-inner">
              {(currentUser?.username || "B").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-white text-sm truncate block">My Billing App</span>
              <div className="text-xs text-slate-400 truncate">
                {currentUser?.username || "Contractor Account"}
              </div>
              {currentUser?.email && (
                <div className="text-[11px] text-slate-500 truncate">{currentUser.email}</div>
              )}
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1b2645]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Primary action */}
        <div className="p-3">
          <button
            onClick={() => setCreating(true)}
            className="w-full flex items-center justify-between px-4 py-2.5 bg-[#4F3DE0] hover:bg-[#4332ca] text-white rounded-lg font-medium text-sm shadow-md shadow-indigo-950/40 transition-all active:scale-[0.99]"
          >
            <span className="flex items-center gap-2"><Plus className="w-4 h-4" /><span>Create Project</span></span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5 text-xs">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">General</div>
            <nav className="space-y-1">
              <NavLink to="/app/home" end onClick={onClose} className={({ isActive }) => navItemClass(isActive)}>
                <LayoutDashboard className="w-4 h-4 text-indigo-400 shrink-0" /><span>Dashboard</span>
              </NavLink>
              <NavLink to="/app/projects" end onClick={onClose} className={({ isActive }) => navItemClass(isActive)}>
                <FolderKanban className="w-4 h-4 text-emerald-400 shrink-0" /><span>Projects</span>
              </NavLink>
              <NavLink to="/app/materials/catalog" onClick={onClose} className={({ isActive }) => navItemClass(isActive)}>
                <BookOpen className="w-4 h-4 text-teal-400 shrink-0" /><span>Material Catalog</span>
              </NavLink>
              <NavLink to="/app/suppliers" onClick={onClose} className={({ isActive }) => navItemClass(isActive)}>
                <Store className="w-4 h-4 text-sky-400 shrink-0" /><span>Suppliers</span>
              </NavLink>

              {/* Items / inventory, existing pages kept as they were */}
              <div>
                <button type="button" onClick={() => setItemsOpen(!itemsOpen)}
                  className={`${groupBtn} ${onItemRoute ? "text-white" : ""}`}>
                  <span className="flex items-center gap-3"><Box className="w-4 h-4 text-blue-400 shrink-0" /><span className="font-semibold">Items</span></span>
                  <Chevron open={itemsOpen} />
                </button>
                {itemsOpen && (
                  <div className="pl-6 pr-1 pt-1 pb-1 space-y-1">
                    <NavLink to="/app/home/items" onClick={onClose} className={({ isActive }) => subNavItemClass(isActive)}><Box className="w-3.5 h-3.5 shrink-0" /><span>Inventory</span></NavLink>
                    <NavLink to="/app/home/godowns" onClick={onClose} className={({ isActive }) => subNavItemClass(isActive)}><Warehouse className="w-3.5 h-3.5 shrink-0" /><span>Godown (Warehouse)</span></NavLink>
                    <NavLink to="/app/home/categories" onClick={onClose} className={({ isActive }) => subNavItemClass(isActive)}><Tags className="w-3.5 h-3.5 shrink-0" /><span>Item Categories</span></NavLink>
                    <NavLink to="/app/home/units" onClick={onClose} className={({ isActive }) => subNavItemClass(isActive)}><Scale className="w-3.5 h-3.5 shrink-0" /><span>Units</span></NavLink>
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Project section */}
          {!activeProject ? (
            <div className="rounded-lg border border-dashed border-[#2a3760] p-4 text-center text-[11px] text-slate-400">
              <Lock className="w-4 h-4 mx-auto mb-2" />
              Select a project on the dashboard to open Labourer Management and Procurement.
            </div>
          ) : (
            <div>
              <div className="mx-1 mb-3 flex items-center gap-2 rounded-lg bg-[#16203a] px-3 py-2">
                <Building2 className="w-4 h-4 text-indigo-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-500">Current project</p>
                  <p className="text-xs font-semibold text-white truncate">{activeProject.name}</p>
                </div>
              </div>
              <nav className="space-y-1">
                {PROJECT_MODULES.map((m) => (
                  <div key={m.key}>
                    <button type="button" className={groupBtn}
                      onClick={() => setOpenGroups({ ...openGroups, [m.key]: !openGroups[m.key] })}>
                      <span className="flex items-center gap-3"><m.icon className={`w-4 h-4 shrink-0 ${m.color}`} /><span>{m.title}</span></span>
                      <Chevron open={openGroups[m.key]} />
                    </button>
                    {openGroups[m.key] && (
                      <div className="pl-6 pr-1 pt-1 pb-1 space-y-1">
                        {m.links.map((l) => (
                          <NavLink key={l.to} to={`/app/projects/${activeProject.id}/${l.to}`} onClick={onClose}
                            className={({ isActive }) => subNavItemClass(isActive)}>
                            <l.icon className="w-3.5 h-3.5 shrink-0" /><span>{l.label}</span>
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </nav>
            </div>
          )}
        </div>

        {/* Scroll helper */}
        <div className="px-4 py-1.5 flex justify-center">
          <button
            onClick={() => { const el = document.querySelector("aside div.overflow-y-auto"); if (el) el.scrollTop += 120; }}
            className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1.5 bg-[#1b2645] hover:bg-[#233157] px-3 py-1 rounded-full transition-colors"
          >
            <span>Scroll for more options</span><ChevronDown className="w-3 h-3" />
          </button>
        </div>

        {/* Bottom bar */}
        <div className="p-3 border-t border-[#1b2542] space-y-2">
          <NavLink to="/app/settings" onClick={onClose} className={({ isActive }) => navItemClass(isActive)}>
            <Settings className="w-4 h-4 text-slate-400 shrink-0" /><span>Settings</span>
          </NavLink>
          <button onClick={handleLogout} className={groupBtn + " justify-start gap-3"}>
            <LogOutIcon className="w-4 h-4 text-slate-400 shrink-0" /><span>LogOut</span>
          </button>
          <div className="flex items-center justify-between px-3 pt-2 text-[11px] text-slate-500 border-t border-[#16203a]">
            <div className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /><span>100% Secure</span></div>
            <span>ISO Certified</span>
          </div>
        </div>
      </aside>

      {creating && <CreateProjectModal onClose={() => setCreating(false)} />}
    </>
  );
}