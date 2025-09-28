import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/Layout';
import AdminHome from '../components/admin/AdminHome';
import StudentManagement from '../components/admin/StudentManagement';
import TeacherManagement from '../components/admin/TeacherManagement';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', path: '' },
    { id: 'students', label: 'Students', path: 'students' },
    { id: 'teachers', label: 'Teachers', path: 'teachers' }
  ];

  return (
    <Layout title="Admin Dashboard" tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab}>
      <Routes>
        <Route path="/" element={<AdminHome />} />
        <Route path="/students" element={<StudentManagement />} />
        <Route path="/teachers" element={<TeacherManagement />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </Layout>
  );
};

export default AdminDashboard;