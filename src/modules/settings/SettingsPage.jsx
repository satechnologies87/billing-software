import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  ShieldCheck,
  BookOpen,
  Store,
  FolderKanban,
  LogOut,
  CheckCircle2,
} from "lucide-react";
import { adminApi } from "../../services/adminApi";
import { logoutUser } from "../../services/authService";

export default function SettingsPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });
  const [apiStatus, setApiStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;
    adminApi
      .getCurrentUser()
      .then((data) => {
        if (!cancelled) {
          setUser(data);
          setApiStatus("connected");
          sessionStorage.setItem("user", JSON.stringify(data));
        }
      })
      .catch(() => {
        if (!cancelled) setApiStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500">
          Account profile, workspace libraries, and connection status
        </p>
      </div>

      {/* Account Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Account Profile</h2>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
              apiStatus === "connected"
                ? "bg-emerald-50 text-emerald-700"
                : apiStatus === "error"
                ? "bg-rose-50 text-rose-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              {apiStatus === "connected"
                ? "Backend Connected"
                : apiStatus === "error"
                ? "Backend Offline"
                : "Checking..."}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <User className="h-3.5 w-3.5" />
              <span>Username</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {user?.username || "—"}
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Mail className="h-3.5 w-3.5" />
              <span>Email</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {user?.email || "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Library Links */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Master Data & Libraries
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Link
            to="/app/materials/catalog"
            className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 hover:border-indigo-300 hover:bg-indigo-50/40 transition"
          >
            <BookOpen className="h-5 w-5 text-indigo-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Material Catalog</p>
              <p className="text-xs text-slate-500">Materials, categories & units</p>
            </div>
          </Link>

          <Link
            to="/app/suppliers"
            className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 hover:border-indigo-300 hover:bg-indigo-50/40 transition"
          >
            <Store className="h-5 w-5 text-teal-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Suppliers</p>
              <p className="text-xs text-slate-500">Vendors & contact directory</p>
            </div>
          </Link>

          <Link
            to="/app/projects"
            className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 hover:border-indigo-300 hover:bg-indigo-50/40 transition"
          >
            <FolderKanban className="h-5 w-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Projects</p>
              <p className="text-xs text-slate-500">Sites, status & budgets</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Security & Session */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-6 w-6 text-emerald-600 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-slate-900">Session Security</p>
            <p className="text-xs text-slate-500">
              Authenticated via JWT with automatic token refresh enabled.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
