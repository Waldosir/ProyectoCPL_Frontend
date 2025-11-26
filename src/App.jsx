import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Home from './pages/Home';
import AdminLogin from './pages/AdminLogin';
import AdminHome from './pages/AdminHome';
import AdminPacientes from './pages/AdminPacientes';
import AdminMedicos from './pages/AdminMedicos';
import AdminMedicoDetail from './pages/AdminMedicoDetail';
import AdminUsuarios from './pages/AdminUsuarios';
import CreateDate from './pages/CreateDate';
import ReadDate from './pages/ReadDate';
import ModifyDate from './pages/ModifyDate';
import DeleteDate from './pages/DeleteDate';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route
            path="/home"
            element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            }
          />
          <Route
            path="/create-date"
            element={
              <PrivateRoute>
                <CreateDate />
              </PrivateRoute>
            }
          />
          <Route
            path="/read-date"
            element={
              <PrivateRoute>
                <ReadDate />
              </PrivateRoute>
            }
          />
          <Route
            path="/modify-date"
            element={
              <PrivateRoute>
                <ModifyDate />
              </PrivateRoute>
            }
          />
          <Route
            path="/delete-date"
            element={
              <PrivateRoute>
                <DeleteDate />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
                  {/* Admin routes */}
                  <Route path="/admin" element={<AdminLogin />} />
                  <Route path="/admin/home" element={<AdminRoute><AdminHome /></AdminRoute>} />
                  <Route path="/admin/pacientes" element={<AdminRoute><AdminPacientes /></AdminRoute>} />
                  <Route path="/admin/medicos" element={<AdminRoute><AdminMedicos /></AdminRoute>} />
                  <Route path="/admin/medicos/:id" element={<AdminRoute><AdminMedicoDetail /></AdminRoute>} />
                  <Route path="/admin/usuarios" element={<AdminRoute><AdminUsuarios /></AdminRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
