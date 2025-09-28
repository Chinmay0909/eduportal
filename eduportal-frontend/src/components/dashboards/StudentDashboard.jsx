// frontend/src/components/dashboards/StudentDashboard.jsx - Student Dashboard
import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  BookOpen, 
  Briefcase, 
  User, 
  Settings, 
  LogOut, 
  Plus,
  Calendar,
  Award,
  TrendingUp,
  Clock,
  CheckCircle,
  FileText,
  ExternalLink
} from 'lucide-react';

const StudentDashboard = () => {
  const { user, logout, getUserDisplayName, getUserInitials } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const handleLogout = async () => {
    await logout();
  };

  const stats = [
    { 
      label: 'Projects Submitted', 
      value: '3', 
      icon: BookOpen, 
      color: 'text-blue-600',
      bgColor: 'bg-blue-50' 
    },
    { 
      label: 'Internships', 
      value: '1', 
      icon: Briefcase, 
      color: 'text-green-600',
      bgColor: 'bg-green-50' 
    },
    { 
      label: 'Current CGPA', 
      value: user?.cgpa || 'N/A', 
      icon: Award, 
      color: 'text-purple-600',
      bgColor: 'bg-purple-50' 
    },
    { 
      label: 'Pending Reviews', 
      value: '2', 
      icon: Clock, 
      color: 'text-orange-600',
      bgColor: 'bg-orange-50' 
    }
  ];

  const recentProjects = [
    {
      id: 1,
      title: 'E-commerce Web Application',
      status: 'Under Review',
      submittedAt: '2024-01-15',
      grade: null,
      statusColor: 'text-yellow-600',
      statusBg: 'bg-yellow-50'
    },
    {
      id: 2,
      title: 'Mobile Task Manager',
      status: 'Approved',
      submittedAt: '2024-01-10',
      grade: 'A',
      statusColor: 'text-green-600',
      statusBg: 'bg-green-50'
    },
    {
      id: 3,
      title: 'Data Visualization Dashboard',
      status: 'Draft',
      submittedAt: null,
      grade: null,
      statusColor: 'text-gray-600',
      statusBg: 'bg-gray-50'
    }
  ];

  const internships = [
    {
      id: 1,
      company: 'Tech Solutions Inc.',
      position: 'Frontend Developer Intern',
      startDate: '2024-01-01',
      endDate: '2024-03-31',
      status: 'Completed',
      verified: true
    }
  ];

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'projects', label: 'Projects', icon: BookOpen },
    { id: 'internships', label: 'Internships', icon: Briefcase },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl p-6 shadow-soft border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`${stat.bgColor} p-3 rounded-lg`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <div className="bg-white rounded-xl p-6 shadow-soft border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Projects</h3>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View All
            </button>
          </div>
          <div className="space-y-3">
            {recentProjects.slice(0, 3).map((project) => (
              <div key={project.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 text-sm">{project.title}</h4>
                  <div className="flex items-center mt-1">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${project.statusBg} ${project.statusColor}`}>
                      {project.status}
                    </span>
                    {project.grade && (
                      <span className="ml-2 text-xs text-gray-500">Grade: {project.grade}</span>
                    )}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-6 shadow-soft border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full flex items-center p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
              <Plus className="w-5 h-5 mr-3" />
              Submit New Project
            </button>
            <button className="w-full flex items-center p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">
              <Briefcase className="w-5 h-5 mr-3" />
              Add Internship
            </button>
            <button className="w-full flex items-center p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors">
              <FileText className="w-5 h-5 mr-3" />
              Update Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderProjects = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Projects</h2>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center">
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </button>
      </div>

      <div className="grid gap-6">
        {recentProjects.map((project) => (
          <div key={project.id} className="bg-white rounded-xl p-6 shadow-soft border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{project.title}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {project.submittedAt ? `Submitted on ${new Date(project.submittedAt).toLocaleDateString()}` : 'Not submitted yet'}
                </p>
              </div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${project.statusBg} ${project.statusColor}`}>
                {project.status}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {project.grade && (
                  <div className="flex items-center">
                    <Award className="w-4 h-4 text-green-600 mr-1" />
                    <span className="text-sm font-medium text-green-600">Grade: {project.grade}</span>
                  </div>
                )}
              </div>
              <div className="flex space-x-2">
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View Details
                </button>
                {project.status === 'Draft' && (
                  <button className="text-green-600 hover:text-green-700 text-sm font-medium">
                    Edit
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderInternships = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Internships</h2>
        <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center">
          <Plus className="w-4 h-4 mr-2" />
          Add Internship
        </button>
      </div>

      <div className="grid gap-6">
        {internships.map((internship) => (
          <div key={internship.id} className="bg-white rounded-xl p-6 shadow-soft border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{internship.company}</h3>
                <p className="text-blue-600 font-medium">{internship.position}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {new Date(internship.startDate).toLocaleDateString()} - {new Date(internship.endDate).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-50 text-green-600">
                  {internship.status}
                </span>
                {internship.verified && (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                )}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-500">Duration: 3 months</span>
                {internship.verified && (
                  <span className="text-sm text-green-600 font-medium">✓ Verified</span>
                )}
              </div>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View Certificate
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Profile Settings</h2>
      
      <div className="bg-white rounded-xl p-6 shadow-soft border border-gray-100">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
            {getUserInitials()}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{getUserDisplayName()}</h3>
            <p className="text-gray-500">{user?.email}</p>
            <p className="text-sm text-blue-600">{user?.studentId} • {user?.department}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
            <input
              type="text"
              value={user?.firstName || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              readOnly
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
            <input
              type="text"
              value={user?.lastName || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              readOnly
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Student ID</label>
            <input
              type="text"
              value={user?.studentId || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
              readOnly
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
            <input
              type="text"
              value={user?.department || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
              readOnly
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Batch</label>
            <input
              type="text"
              value={user?.batch || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Enrollment Year</label>
            <input
              type="text"
              value={user?.enrollmentYear || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
              readOnly
            />
          </div>
        </div>

        <div className="mt-6 flex space-x-3">
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
            Update Profile
          </button>
          <button className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg">
            Change Password
          </button>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'projects':
        return renderProjects();
      case 'internships':
        return renderInternships();
      case 'profile':
        return renderProfile();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <span className="font-bold text-xl text-gray-900">EduPortal</span>
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user?.firstName}!</span>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                  {getUserInitials()}
                </div>
                <button
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-red-600 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-64 bg-white rounded-xl shadow-soft p-6 h-fit">
            <nav className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center px-3 py-2 rounded-lg text-left transition-colors ${
                      activeTab === item.id
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5 mr-3" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;