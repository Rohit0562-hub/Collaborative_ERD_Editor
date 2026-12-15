import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import Editor from "./pages/editor/Editor";

function App() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register/>} />
      </Route>

      <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/editor/:projectId" element={<Editor />} />
      </Route>

    <Route path="/" element={<Navigate to="/dashboard" replace />} />

    <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}

export default App;