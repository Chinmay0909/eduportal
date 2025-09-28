import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { studentAPI } from '../../services/api';
import { Upload, FileText, Users, User, Plus, X } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner';
import toast from 'react-hot-toast';

const ProjectSubmission = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [projectType, setProjectType] = useState('individual');
  const [members, setMembers] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm();

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const response = await studentAPI.getTeachers();
      if (response.data.success) {
        setTeachers(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch teachers:', error);
      toast.error('Failed to load teachers');
    } finally {
      setLoading(false);
    }
  };

  const addMember = () => {
    setMembers([...members, { name: '', studentId: '' }]);
  };

  const removeMember = (index) => {
    setMembers(members.filter((_, i) => i !== index));
  };

  const updateMember = (index, field, value) => {
    const updatedMembers = [...members];
    updatedMembers[index][field] = value;
    setMembers(updatedMembers);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (file.type !== 'application/zip' && file.type !== 'application/x-zip-compressed') {
        toast.error('Please select a ZIP file');
        e.target.value = '';
        return;
      }
      
      // Validate file size (50MB max)
      if (file.size > 50 * 1024 * 1024) {
        toast.error('File size must be less than 50MB');
        e.target.value = '';
        return;
      }
      
      setSelectedFile(file);
    }
  };

  const onSubmit = async (data) => {
    if (!selectedFile) {
      toast.error('Please select a project file (ZIP)');
      return;
    }

    if (projectType === 'group' && members.length === 0) {
      toast.error('Please add at least one team member for group projects');
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('projectName', data.projectName);
      formData.append('department', data.department);
      formData.append('year', data.year);
      formData.append('semester', data.semester);
      formData.append('projectType', projectType);
      formData.append('projectGuideId', data.projectGuideId);
      formData.append('projectFile', selectedFile);

      if (projectType === 'group' && members.length > 0) {
        formData.append('members', JSON.stringify(members));
      }

      const response = await studentAPI.submitProject(formData);
      
      if (response.data.success) {
        toast.success('Project submitted successfully!');
        reset();
        setSelectedFile(null);
        setMembers([]);
        setProjectType('individual');
        
        // Reset file input
        const fileInput = document.getElementById('projectFile');
        if (fileInput) fileInput.value = '';
      }
    } catch (error) {
      console.error('Failed to submit project:', error);
      toast.error(error.response?.data?.message || 'Failed to submit project');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading submission form..." />;
  }

  const departments = ['Computer Science & Engineering', 'Electrical Engineering','Electronics & Computer Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Mechatronics Engineering','Automation & Robotics','Artifical Intelligence & Data Science','Basic Science & Humanities'];
  const years = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
  const semesters = ['1st Semester', '2nd Semester', '3rd Semester', '4th Semester', '5th Semester', '6th Semester', '7th Semester', '8th Semester'];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Submit Project</h2>
        <p className="text-gray-600">Upload your project with complete documentation</p>
      </div>

      {/* Submission Form */}
      <div className="card">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Project Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label className="form-label">Project Name *</label>
              <input
                type="text"
                className="input"
                placeholder="Enter your project name"
                {...register('projectName', {
                  required: 'Project name is required',
                  minLength: { value: 3, message: 'Project name must be at least 3 characters' }
                })}
              />
              {errors.projectName && (
                <p className="form-error">{errors.projectName.message}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Department *</label>
              <select
                className="input"
                {...register('department', { required: 'Department is required' })}
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              {errors.department && (
                <p className="form-error">{errors.department.message}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Academic Year *</label>
              <select
                className="input"
                {...register('year', { required: 'Year is required' })}
              >
                <option value="">Select Year</option>
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
              {errors.year && (
                <p className="form-error">{errors.year.message}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Semester *</label>
              <select
                className="input"
                {...register('semester', { required: 'Semester is required' })}
              >
                <option value="">Select Semester</option>
                {semesters.map(semester => (
                  <option key={semester} value={semester}>{semester}</option>
                ))}
              </select>
              {errors.semester && (
                <p className="form-error">{errors.semester.message}</p>
              )}
            </div>
          </div>

          {/* Project Type */}
          <div className="form-group">
            <label className="form-label">Project Type *</label>
            <div className="flex space-x-6">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="individual"
                  checked={projectType === 'individual'}
                  onChange={(e) => {
                    setProjectType(e.target.value);
                    setMembers([]);
                  }}
                  className="mr-2"
                />
                <User className="h-4 w-4 mr-1" />
                Individual Project
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="group"
                  checked={projectType === 'group'}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="mr-2"
                />
                <Users className="h-4 w-4 mr-1" />
                Group Project
              </label>
            </div>
          </div>

          {/* Team Members (for group projects) */}
          {projectType === 'group' && (
            <div className="form-group">
              <div className="flex justify-between items-center mb-3">
                <label className="form-label">Team Members</label>
                <button
                  type="button"
                  onClick={addMember}
                  className="btn btn-secondary text-sm flex items-center space-x-1"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Member</span>
                </button>
              </div>
              
              {members.length === 0 ? (
                <div className="text-center py-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">No team members added yet</p>
                  <p className="text-sm text-gray-400">Click "Add Member" to add team members</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {members.map((member, index) => (
                    <div key={index} className="flex space-x-3 items-start p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Member Name"
                          value={member.name}
                          onChange={(e) => updateMember(index, 'name', e.target.value)}
                          className="input"
                        />
                        <input
                          type="text"
                          placeholder="Student ID"
                          value={member.studentId}
                          onChange={(e) => updateMember(index, 'studentId', e.target.value)}
                          className="input"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMember(index)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-md transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Project Guide */}
          <div className="form-group">
            <label className="form-label">Project Guide *</label>
            <select
              className="input"
              {...register('projectGuideId', { required: 'Project guide is required' })}
            >
              <option value="">Select Project Guide</option>
              {teachers.map(teacher => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.first_name} {teacher.last_name} - {teacher.department}
                  {teacher.specialization && ` (${teacher.specialization})`}
                </option>
              ))}
            </select>
            {errors.projectGuideId && (
              <p className="form-error">{errors.projectGuideId.message}</p>
            )}
          </div>

          {/* File Upload */}
          <div className="form-group">
            <label className="form-label">Project File (ZIP) *</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
              <input
                type="file"
                id="projectFile"
                accept=".zip"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="projectFile" className="cursor-pointer">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-700 mb-2">
                  {selectedFile ? selectedFile.name : 'Choose ZIP file to upload'}
                </p>
                <p className="text-sm text-gray-500">
                  {selectedFile 
                    ? `File size: ${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
                    : 'Maximum file size: 50MB. Only ZIP files are allowed.'
                  }
                </p>
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-6">
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary flex items-center space-x-2"
            >
              {submitting ? (
                <LoadingSpinner size="sm" text="Submitting..." />
              ) : (
                <>
                  <FileText className="h-4 w-4" />
                  <span>Submit Project</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Guidelines */}
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Submission Guidelines</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li className="flex items-start">
            <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span>Ensure your project is compressed in ZIP format before uploading</span>
          </li>
          <li className="flex items-start">
            <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span>Include all necessary documentation, source code, and README files</span>
          </li>
          <li className="flex items-start">
            <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span>Choose the appropriate project guide who will review your submission</span>
          </li>
          <li className="flex items-start">
            <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span>For group projects, add all team members with their correct Student IDs</span>
          </li>
          <li className="flex items-start">
            <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span>File size should not exceed 50MB. Contact admin if you need to upload larger files</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default ProjectSubmission;