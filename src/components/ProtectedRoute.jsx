import { Navigate } from "react-router-dom";

// Blocks the app pages if the user isn't logged in
export default function ProtectedRoute({ children }) {
  const token = sessionStorage.getItem("access");
  return token ? children : <Navigate to="/login" replace />;
}
