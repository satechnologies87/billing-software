import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";
import Login from "./modules/auth/login";
import DashboardPage from "./modules/dashboard/DashboardPage";
import ItemsPage from "./modules/items/ItemsPage";
import ItemDetailsPage from "./modules/items/ItemDetailsPage";
import CategoriesPage from "./modules/categories/CategoriesPage";
import UnitsPage from "./modules/units/UnitsPage";
import GodownsPage from "./modules/godowns/GodownsPage";
import { ToastProvider } from "./components/Toast";
import ModulePlaceholder from "./components/ModulePlaceholder";
import { ProjectProvider } from "./context/ProjectContext";
import LabourersPage from "./modules/labourers/LabourersPage";
import AttendancePage from "./modules/labourers/AttendancePage";
import WagesPage from "./modules/labourers/WagesPage";

const PROJECT_PAGES = [
  ["materials", "Materials"],
  ["suppliers", "Suppliers"],
  ["purchase-orders", "Purchase Orders"],
];

function PublicRoute({ children }) {
  const token = sessionStorage.getItem("access");
  return token ? <Navigate to="/app/home" replace /> : children;
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />

          {/* Layout is /app, so every child path starts with /app/... */}
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <ProjectProvider>
                  <AppLayout />
                </ProjectProvider>
              </ProtectedRoute>
            }
          >
              <Route index element={<Navigate to="home" replace />} />
              <Route path="home" element={<DashboardPage />} />

              {/* Existing pages, kept so nothing breaks */}
              <Route path="home">
                <Route index element={<DashboardPage />} />
                <Route path="items" element={<ItemsPage />} />
                <Route path="items/:id" element={<ItemDetailsPage />} />
                <Route path="categories" element={<CategoriesPage />} />
                <Route path="units" element={<UnitsPage />} />
                <Route path="godowns" element={<GodownsPage />} />
              </Route>

              {/* Temporary pages */}
              <Route path="projects" element={<ModulePlaceholder title="Projects" />} />
              <Route path="settings" element={<ModulePlaceholder title="Settings" />} />
              <Route path="projects/:projectId/labourers" element={<LabourersPage />} />
              <Route path="projects/:projectId/attendance" element={<AttendancePage />} />
              <Route path="projects/:projectId/wages" element={<WagesPage />} />
              {PROJECT_PAGES.map(([path, title]) => (
                <Route
                  key={path}
                  path={`projects/:projectId/${path}`}
                  element={<ModulePlaceholder title={title} />}
                />
              ))}
            </Route>

            <Route path="*" element={<Navigate to="/app/home" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}