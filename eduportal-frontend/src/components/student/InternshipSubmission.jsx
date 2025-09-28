import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { studentAPI } from '../../services/api';
import { Upload, Briefcase, FileText } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner';
import toast from 'react-hot-toast';

const InternshipSubmission = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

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

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please select a PDF, JPG, or PNG file');
        e.target.value = '';
        return;
      }
      
      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        e.target.value = '';
        return;
      }
      
      setSelectedFile(file);
    }
  };

  const onSubmit = async (data) => {
    if (!selectedFile) {
      toast.error('Please select a certificate file');
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('companyName', data.companyName);
      formData.append('role', data.role);
      formData.append('duration', data.duration);
      formData.append('stipend', data.stipend);
      formData.append('internshipGuideId', data.internshipGuideId);
      formData.append('certificate', selectedFile);

      const response = await studentAPI.submitInternship(formData);
      
      if (response.data.success) {
        toast.success('Internship certificate submitted successfully!');
        reset();
        setSelectedFile(null);
        
        // Reset file input
        const fileInput = document.getElementById('certificateFile');
        if (fileInput) fileInput.value = '';
      }
    } catch (error) {
      console.error('Failed to submit internship:', error);
      toast.error(error.response?.data?.message || 'Failed to submit internship certificate');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading submission form..." />;
  }

  const durationOptions = [
    '1 month', '2 months', '3 months', '4 months', '5 months', '6 months',
    '1 week', '2 weeks', '3 weeks', '4 weeks',
    '1 year', '2 years'
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Submit Internship Certificate</h2>
        <p className="text-gray-600">Upload your internship completion certificate for verification</p>
      </div>

      {/* Submission Form */}
      <div className="card">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Internship Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label className="form-label">Company Name *</label>
              <input
                type="text"
                className="input"
                placeholder="Enter company name"
                {...register('companyName', {
                  required: 'Company name is required',
                  minLength: { value: 2, message: 'Company name must be at least 2 characters' }
                })}
              />
              {errors.companyName && (
                <p className="form-error">{errors.companyName.message}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Role/Position *</label>
              <input
                type="text"
                className="input"
                placeholder="e.g., Software Developer Intern"
                {...register('role', {
                  required: 'Role is required',
                  minLength: { value: 2, message: 'Role must be at least 2 characters' }
                })}
              />
              {errors.role && (
                <p className="form-error">{errors.role.message}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Duration *</label>
              <select
                className="input"
                {...register('duration', { required: 'Duration is required' })}
              >
                <option value="">Select Duration</option>
                {durationOptions.map(duration => (
                  <option key={duration} value={duration}>{duration}</option>
                ))}
              </select>
              {errors.duration && (
                <p className="form-error">{errors.duration.message}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Stipend *</label>
              <select
                className="input"
                {...register('stipend', { required: 'Please specify if stipend was provided' })}
              >
                <option value="">Select Option</option>
                <option value="yes">Yes, I received stipend</option>
                <option value="no">No, it was unpaid</option>
              </select>
              {errors.stipend && (
                <p className="form-error">{errors.stipend.message}</p>
              )}
            </div>
          </div>

          {/* Internship Guide */}
          <div className="form-group">
            <label className="form-label">Internship Guide/Verifier *</label>
            <select
              className="input"
              {...register('internshipGuideId', { required: 'Please select a teacher to verify your internship' })}
            >
              <option value="">Select Teacher for Verification</option>
              {teachers.map(teacher => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.first_name} {teacher.last_name} - {teacher.department}
                  {teacher.specialization && ` (${teacher.specialization})`}
                </option>
              ))}
            </select>
            {errors.internshipGuideId && (
              <p className="form-error">{errors.internshipGuideId.message}</p>
            )}
            <p className="text-sm text-gray-500 mt-1">
              Select a teacher who will verify and validate your internship certificate
            </p>
          </div>

          {/* Certificate Upload */}
          <div className="form-group">
            <label className="form-label">Internship Certificate *</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
              <input
                type="file"
                id="certificateFile"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="certificateFile" className="cursor-pointer">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-700 mb-2">
                  {selectedFile ? selectedFile.name : 'Choose certificate file to upload'}
                </p>
                <p className="text-sm text-gray-500">
                  {selectedFile 
                    ? `File size: ${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
                    : 'Maximum file size: 10MB. Accepted formats: PDF, JPG, PNG'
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
                  <Briefcase className="h-4 w-4" />
                  <span>Submit Certificate</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Guidelines */}
      <div className="card bg-purple-50 border-purple-200">
        <h3 className="text-lg font-semibold text-purple-900 mb-3">Submission Guidelines</h3>
        <ul className="space-y-2 text-sm text-purple-800">
          <li className="flex items-start">
            <span className="inline-block w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span>Upload a clear, readable copy of your internship completion certificate</span>
          </li>
          <li className="flex items-start">
            <span className="inline-block w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span>Accepted file formats: PDF (recommended), JPG, or PNG</span>
          </li>
          <li className="flex items-start">
            <span className="inline-block w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span>Ensure all text on the certificate is clearly visible and readable</span>
          </li>
          <li className="flex items-start">
            <span className="inline-block w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span>Select an appropriate teacher who can verify your internship details</span>
          </li>
          <li className="flex items-start">
            <span className="inline-block w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span>File size should not exceed 10MB</span>
          </li>
          <li className="flex items-start">
            <span className="inline-block w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span>Double-check all information before submitting as it cannot be edited later</span>
          </li>
        </ul>
      </div>

      {/* Additional Information */}
      <div className="card bg-gray-50">
        <h4 className="font-medium text-gray-900 mb-2">What happens after submission?</h4>
        <div className="space-y-2 text-sm text-gray-600">
          <p>1. Your certificate will be reviewed by the selected teacher</p>
          <p>2. The teacher will verify the authenticity and details of your internship</p>
          <p>3. You'll receive feedback and status updates on your dashboard</p>
          <p>4. Once verified, your certificate will be added to the institutional repository</p>
        </div>
      </div>
    </div>
  );
};

export default InternshipSubmission;