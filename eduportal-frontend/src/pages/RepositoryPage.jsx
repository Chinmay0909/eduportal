// src/pages/RepositoryPage.jsx
import React, { useState, useEffect } from 'react';
import { teacherAPI, formatDate } from '../services/api';
import Layout from '../components/Layout';
import { FileText, Briefcase, Download, Search, Filter, Users, User, CheckCircle } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const RepositoryPage = () => {
  const [projects, setProjects] = useState([]);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('projects');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterYear, setFilterYear] = useState('all');

  useEffect(() => {
    fetchRepositoryData();
  }, []);

  // Helper function to safely parse members data
  const parseMembers = (members) => {
    if (!members) return [];
    
    // If it's already an array, return it
    if (Array.isArray(members)) {
      return members;
    }
    
    // If it's a string, try to parse it
    if (typeof members === 'string') {
      try {
        const parsed = JSON.parse(members);
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.error('Error parsing members:', error);
        return [];
      }
    }
    
    // If it's an object, wrap in array
    if (typeof members === 'object') {
      return [members];
    }
    
    return [];
  };

  const fetchRepositoryData = async () => {
    try {
      const [projectsResponse, internshipsResponse] = await Promise.all([
        teacherAPI.getRepositoryProjects(),
        teacherAPI.getRepositoryInternships()
      ]);

      if (projectsResponse.data.success) {
        setProjects(projectsResponse.data.data);
      }
      
      if (internshipsResponse.data.success) {
        setInternships(internshipsResponse.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch repository data:', error);
      toast.error('Failed to load repository');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadProject = async (projectId, projectTitle, studentName) => {
    try {
      const response = await teacherAPI.downloadProject(projectId);
      if (response.data.success) {
        const downloadUrl = response.data.data.downloadUrl;
        const fileName = response.data.data.fileName || `${projectTitle}_${studentName}.zip`;
        
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = fileName;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success('Download started');
      }
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Failed to download project');
    }
  };

  const handleDownloadCertificate = async (internshipId, companyName, position, studentName) => {
    try {
      const response = await teacherAPI.downloadCertificate(internshipId);
      if (response.data.success) {
        const downloadUrl = response.data.data.downloadUrl;
        const fileName = response.data.data.fileName || `${companyName}_${position}_${studentName}_certificate.pdf`;
        
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = fileName;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success('Download started');
      }
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Failed to download certificate');
    }
  };

  // Filter and search logic
  const filterItems = (items, type) => {
    return items.filter(item => {
      const matchesSearch = searchTerm === '' || 
        (type === 'projects' ? 
          item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.guide_name.toLowerCase().includes(searchTerm.toLowerCase())
        :
          item.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.student_name.toLowerCase().includes(searchTerm.toLowerCase())
        );

      const matchesDepartment = filterDepartment === 'all' || 
        item.student_department === filterDepartment;

      const matchesYear = filterYear === 'all' || 
        (type === 'projects' ? item.year === filterYear : true);

      return matchesSearch && matchesDepartment && matchesYear;
    });
  };

  const filteredProjects = filterItems(projects, 'projects');
  const filteredInternships = filterItems(internships, 'internships');

  // Get unique departments and years for filters
  const departments = [...new Set([...projects, ...internships].map(item => item.student_department))];
  const years = [...new Set(projects.map(project => project.year))];

  const tabs = [
    { id: 'projects', label: `Projects (${filteredProjects.length})`, path: 'projects' },
    { id: 'internships', label: `Internships (${filteredInternships.length})`, path: 'internships' }
  ];

  if (loading) {
    return (
      <Layout title="Repository" tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab}>
        <LoadingSpinner text="Loading repository..." />
      </Layout>
    );
  }

  return (
    <Layout title="Project & Certificate Repository" tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Academic Repository</h2>
          <p className="text-gray-600">
            Access all approved projects and verified internship certificates
          </p>
        </div>

        {/* Search and Filter */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>

            {/* Department Filter */}
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="input"
            >
              <option value="all">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>

            {/* Year Filter (for projects only) */}
            {activeTab === 'projects' && (
              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="input"
              >
                <option value="all">All Years</option>
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            )}

            {/* Clear Filters */}
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterDepartment('all');
                setFilterYear('all');
              }}
              className="btn btn-secondary flex items-center space-x-2"
            >
              <Filter className="h-4 w-4" />
              <span>Clear Filters</span>
            </button>
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'projects' ? (
          <div className="space-y-4">
            {filteredProjects.length === 0 ? (
              <div className="card text-center py-12">
                <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
                <p className="text-gray-500">
                  {searchTerm || filterDepartment !== 'all' || filterYear !== 'all'
                    ? 'Try adjusting your search or filters'
                    : 'No approved projects available yet'
                  }
                </p>
              </div>
            ) : (
              filteredProjects.map((project) => {
                const members = parseMembers(project.members);
                
                return (
                  <div key={project.id} className="card hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {/* Project Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">
                              {project.title}
                            </h3>
                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                              <span className="flex items-center">
                                {project.project_type === 'group' ? (
                                  <Users className="h-4 w-4 mr-1" />
                                ) : (
                                  <User className="h-4 w-4 mr-1" />
                                )}
                                {project.project_type === 'group' ? 'Group Project' : 'Individual Project'}
                              </span>
                              <span>{project.department}</span>
                              <span>{project.year} - {project.semester}</span>
                            </div>
                          </div>
                          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Approved
                          </div>
                        </div>

                        {/* Project Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-gray-600">Student</p>
                            <p className="font-medium text-gray-900">
                              {project.student_name} ({project.student_id})
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Department</p>
                            <p className="font-medium text-gray-900">{project.student_department}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Project Guide</p>
                            <p className="font-medium text-gray-900">{project.guide_name}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Approved Date</p>
                            <p className="font-medium text-gray-900">{formatDate(project.approval_date)}</p>
                          </div>
                        </div>

                        {/* Team Members (for group projects) */}
                        {project.project_type === 'group' && members.length > 0 && (
                          <div className="mb-4">
                            <p className="text-sm text-gray-600 mb-2">Team Members</p>
                            <div className="flex flex-wrap gap-2">
                              {members.map((member, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                                >
                                  {typeof member === 'object' ? `${member.name} (${member.studentId})` : member}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Download Action */}
                        <div className="flex justify-end pt-4 border-t border-gray-200">
                          <button
                            onClick={() => handleDownloadProject(project.id, project.title, project.student_name)}
                            className="flex items-center btn btn-primary text-sm"
                          >
                            <Download className="h-4 w-4 mr-1" />
                            Download Project
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredInternships.length === 0 ? (
              <div className="card text-center py-12">
                <Briefcase className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No internships found</h3>
                <p className="text-gray-500">
                  {searchTerm || filterDepartment !== 'all'
                    ? 'Try adjusting your search or filters'
                    : 'No verified internship certificates available yet'
                  }
                </p>
              </div>
            ) : (
              filteredInternships.map((internship) => (
                <div key={internship.id} className="card hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* Internship Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {internship.position} at {internship.company_name}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span>{internship.duration}</span>
                            <span>{internship.stipend === 'yes' ? 'Paid' : 'Unpaid'}</span>
                          </div>
                        </div>
                        <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Verified
                        </div>
                      </div>

                      {/* Internship Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Student</p>
                          <p className="font-medium text-gray-900">
                            {internship.student_name} ({internship.student_id})
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Department</p>
                          <p className="font-medium text-gray-900">{internship.student_department}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Verified by</p>
                          <p className="font-medium text-gray-900">{internship.guide_name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Verification Date</p>
                          <p className="font-medium text-gray-900">{formatDate(internship.verification_date)}</p>
                        </div>
                      </div>

                      {/* Company Information */}
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-gray-900 mb-2">Internship Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                          <div>
                            <span className="text-gray-600">Duration:</span>
                            <span className="ml-2 font-medium text-gray-900">{internship.duration}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Start Date:</span>
                            <span className="ml-2 font-medium text-gray-900">{formatDate(internship.start_date)}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">End Date:</span>
                            <span className="ml-2 font-medium text-gray-900">{formatDate(internship.end_date)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Download Action */}
                      <div className="flex justify-end pt-4 border-t border-gray-200">
                        <button
                          onClick={() => handleDownloadCertificate(internship.id, internship.company_name, internship.position, internship.student_name)}
                          className="flex items-center btn btn-primary text-sm"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download Certificate
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Repository Stats */}
        <div className="card bg-gray-50">
          <h4 className="font-medium text-gray-900 mb-3">Repository Statistics</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-blue-600">{projects.length}</p>
              <p className="text-sm text-gray-600">Approved Projects</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-600">{internships.length}</p>
              <p className="text-sm text-gray-600">Verified Internships</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">{departments.length}</p>
              <p className="text-sm text-gray-600">Departments</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-600">
                {[...new Set([...projects.map(p => p.student_name), ...internships.map(i => i.student_name)])].length}
              </p>
              <p className="text-sm text-gray-600">Contributing Students</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default RepositoryPage;