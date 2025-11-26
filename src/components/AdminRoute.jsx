import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div style={{padding:20}}>Loading...</div>;

  if (user && user.role === 'admin') return children;

  return <Navigate to="/admin" />;
};

export default AdminRoute;
