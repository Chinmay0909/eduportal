import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/Layout';
import TeacherHome from '../components/teacher/TeacherHome';
import TeacherProjects from '../components/teacher/TeacherProjects';
import TeacherInternships from '../components/teacher/TeacherInternships';
import StudentVerification from '../components/teacher/StudentVerification';
import RepositoryPage from './RepositoryPage';

const TeacherDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', path: '' },
    { id: 'students', label: 'Student Verification', path: 'students' },
    { id: 'projects', label: 'Projects to Review', path: 'projects' },
    { id: 'internships', label: 'Internships to Verify', path: 'internships' },
    { id: 'repository', label: 'Repository', path: 'repository' }
  ];

  return (
    <Layout title="Teacher Dashboard" tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab}>
      <Routes>
        <Route path="/" element={<TeacherHome />} />
        <Route path="/students" element={<StudentVerification />} />
        <Route path="/projects" element={<TeacherProjects />} />
        <Route path="/internships" element={<TeacherInternships />} />
        <Route path="/repository" element={<RepositoryPage/>} />
        <Route path="*" element={<Navigate to="/teacher" replace />} />
      </Routes>
    </Layout>
  );
};

export default TeacherDashboard;