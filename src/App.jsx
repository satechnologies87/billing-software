import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import Login from './modules/auth/login';
import DashboardPage from './modules/dashboard/DashboardPage';
import ItemsPage from './modules/items/ItemsPage';
import ItemDetailsPage from './modules/items/ItemDetailsPage';
import CategoriesPage from './modules/categories/CategoriesPage';
import UnitsPage from './modules/units/UnitsPage';
import GodownsPage from './modules/godowns/GodownsPage';
import { ToastProvider } from './components/Toast';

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

          {/* App Layout wrapped routes */}
          <Route
            path="/app/home" element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="items" element={<ItemsPage />} />
            <Route path="items/:id" element={<ItemDetailsPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="units" element={<UnitsPage />} />
            <Route path="godowns" element={<GodownsPage />} />
          </Route>

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/app/home" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
