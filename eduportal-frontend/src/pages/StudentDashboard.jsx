import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/Layout';
import StudentHome from '../components/student/StudentHome';
import ProjectSubmission from '../components/student/ProjectSubmission';
import InternshipSubmission from '../components/student/InternshipSubmission';
import StudentProjects from '../components/student/StudentProjects';
import StudentInternships from '../components/student/StudentInternships';

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', path: '' },
    { id: 'projects', label: 'My Projects', path: 'projects' },
    { id: 'internships', label: 'My Internships', path: 'internships' },
    { id: 'submit-project', label: 'Submit Project', path: 'submit-project' },
    { id: 'submit-internship', label: 'Submit Internship', path: 'submit-internship' }
  ];

  return (
    <Layout title="Student Dashboard" tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab}>
      <Routes>
        <Route path="/" element={<StudentHome />} />
        <Route path="/projects" element={<StudentProjects />} />
        <Route path="/internships" element={<StudentInternships />} />
        <Route path="/submit-project" element={<ProjectSubmission />} />
        <Route path="/submit-internship" element={<InternshipSubmission />} />
        <Route path="*" element={<Navigate to="/student" replace />} />
      </Routes>
    </Layout>
  );
};

export default StudentDashboard;