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
import { ProjectProvider } from "./context/ProjectContext";
import ProjectsPage from "./modules/projects/ProjectsPage";
import SettingsPage from "./modules/settings/SettingsPage";
import LabourersPage from "./modules/labourers/LabourersPage";
import AttendancePage from "./modules/labourers/AttendancePage";
import WagesPage from "./modules/labourers/WagesPage";
import MaterialsPage from "./modules/materials/MaterialsPage";
import MaterialCatalogPage from "./modules/materials/MaterialCatalogPage";
import SuppliersPage from "./modules/materials/SuppliersPage";
import PurchaseOrdersPage from "./modules/materials/PurchaseOrdersPage";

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

            {/* Existing pages, kept so nothing breaks */}
            <Route path="home">
              <Route index element={<DashboardPage />} />
              <Route path="items" element={<ItemsPage />} />
              <Route path="items/:id" element={<ItemDetailsPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="units" element={<UnitsPage />} />
              <Route path="godowns" element={<GodownsPage />} />
            </Route>

            {/* Core Global Modules */}
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="materials/catalog" element={<MaterialCatalogPage />} />
            <Route path="suppliers" element={<SuppliersPage />} />
            <Route path="settings" element={<SettingsPage />} />

            {/* Project-Scoped Modules */}
            <Route path="projects/:projectId/labourers" element={<LabourersPage />} />
            <Route path="projects/:projectId/attendance" element={<AttendancePage />} />
            <Route path="projects/:projectId/wages" element={<WagesPage />} />
            <Route path="projects/:projectId/materials" element={<MaterialsPage />} />
            <Route path="projects/:projectId/suppliers" element={<SuppliersPage />} />
            <Route path="projects/:projectId/purchase-orders" element={<PurchaseOrdersPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/app/home" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
