import React, { useState, useEffect } from 'react';
import { studentAPI } from '../services/api';
import { toast } from 'react-toastify';

const JobApplicationForm = ({ job, onClose, onSubmit, existingApplication = null }) => {
  console.log('JobApplicationForm rendering with job:', job);
  
  const [formData, setFormData] = useState({
    name: '',
    rollNumber: '',
    branch: '',
    year: '',
    cgpa: '',
    backlogs: 0,
    phone: '',
    email: '',
    skills: [],
    resumeOption: existingApplication?.resume ? 'current' : 'new',
    resumeFile: null,
    coverLetter: ''
  });
  
  const [studentProfile, setStudentProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchStudentProfile();
  }, []);

  const fetchStudentProfile = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getProfile();
      if (response.data.success) {
        const profile = response.data.data;
        setStudentProfile(profile);
        
        // Auto-populate form with student profile data
        setFormData(prev => ({
          ...prev,
          name: profile.userId?.name || '',
          rollNumber: profile.rollNumber || '',
          branch: profile.branch || '',
          year: profile.year || '',
          cgpa: profile.cgpa || '',
          backlogs: profile.backlogs || 0,
          phone: profile.phone || '',
          email: profile.userId?.email || '',
          skills: profile.skills || [],
          resumeOption: profile.resume && profile.resume.trim() !== '' ? 'current' : 'new'
        }));
      }
    } catch (err) {
      console.error('Error fetching student profile:', err);
      toast.error('Failed to load student profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSkillsChange = (e) => {
    const skills = e.target.value.split(',').map(skill => skill.trim()).filter(skill => skill);
    setFormData(prev => ({
      ...prev,
      skills
    }));
  };

  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type and size
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!allowedTypes.includes(file.type)) {
        setErrors(prev => ({
          ...prev,
          resumeFile: 'Please upload a PDF or Word document'
        }));
        return;
      }

      if (file.size > maxSize) {
        setErrors(prev => ({
          ...prev,
          resumeFile: 'File size must be less than 5MB'
        }));
        return;
      }

      setFormData(prev => ({
        ...prev,
        resumeFile: file
      }));
      
      // Clear error
      if (errors.resumeFile) {
        setErrors(prev => ({
          ...prev,
          resumeFile: ''
        }));
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.rollNumber.trim()) newErrors.rollNumber = 'Roll number is required';
    if (!formData.branch) newErrors.branch = 'Branch is required';
    if (!formData.year) newErrors.year = 'Year is required';
    if (!formData.cgpa || formData.cgpa < 0 || formData.cgpa > 10) {
      newErrors.cgpa = 'Valid CGPA (0-10) is required';
    }
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (formData.resumeOption === 'new' && !formData.resumeFile) {
      newErrors.resumeFile = 'Resume file is required';
    }
    if (formData.skills.length === 0) newErrors.skills = 'At least one skill is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    try {
      setLoading(true);
      
      // Prepare application data
      const applicationData = {
        jobId: job._id,
        studentData: {
          name: formData.name,
          rollNumber: formData.rollNumber,
          branch: formData.branch,
          year: formData.year,
          cgpa: formData.cgpa,
          backlogs: formData.backlogs,
          phone: formData.phone,
          email: formData.email,
          skills: formData.skills
        },
        coverLetter: formData.coverLetter,
        resumeOption: formData.resumeOption
      };

      // If new resume, upload it first
      if (formData.resumeOption === 'new' && formData.resumeFile) {
        const resumeFormData = new FormData();
        resumeFormData.append('resume', formData.resumeFile);
        
        const uploadResponse = await studentAPI.uploadResume(resumeFormData);
        if (uploadResponse.data.success) {
          applicationData.resumeUrl = uploadResponse.data.data.resumeUrl;
        }
      }

      // Submit application
      const response = await studentAPI.applyJob(applicationData);
      
      if (response.data.success) {
        toast.success('Application submitted successfully!');
        onSubmit(response.data.data);
        onClose();
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to submit application';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !studentProfile) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="modal show d-block" style={{ 
      backgroundColor: 'rgba(0,0,0,0.5)',
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      zIndex: 1050,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="modal-dialog modal-lg" style={{ 
        position: 'relative',
        margin: '0',
        maxWidth: '900px',
        width: '100%',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div className="modal-content" style={{ 
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title">
              <i className="bi bi-briefcase me-2"></i>
              Apply for {job?.title}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="modal-body" style={{ 
              overflowY: 'auto',
              maxHeight: 'calc(90vh - 140px)',
              padding: '20px'
            }}>
              {/* Job Information */}
              <div className="alert alert-info mb-4">
                <h6 className="mb-2">
                  <i className="bi bi-info-circle me-2"></i>
                  Job Information
                </h6>
                <div className="row">
                  <div className="col-md-6">
                    <strong>Company:</strong> {job?.companyName || 'N/A'}
                  </div>
                  <div className="col-md-6">
                    <strong>Type:</strong> {job?.type || 'N/A'}
                  </div>
                  <div className="col-md-6 mt-2">
                    <strong>Location:</strong> {job?.location || 'N/A'}
                  </div>
                  <div className="col-md-6 mt-2">
                    <strong>Package:</strong> {job?.salary || 'N/A'}
                  </div>
                </div>
              </div>

              {/* Student Information */}
              <div className="mb-4">
                <h6 className="mb-3">
                  <i className="bi bi-person me-2"></i>
                  Student Information
                </h6>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Name *</label>
                    <input
                      type="text"
                      className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                    />
                    {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Roll Number *</label>
                    <input
                      type="text"
                      className={`form-control ${errors.rollNumber ? 'is-invalid' : ''}`}
                      name="rollNumber"
                      value={formData.rollNumber}
                      onChange={handleInputChange}
                      placeholder="Enter your roll number"
                    />
                    {errors.rollNumber && <div className="invalid-feedback">{errors.rollNumber}</div>}
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Branch *</label>
                    <select
                      className={`form-select ${errors.branch ? 'is-invalid' : ''}`}
                      name="branch"
                      value={formData.branch}
                      onChange={handleInputChange}
                    >
                      <option value="">Select Branch</option>
                      <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                      <option value="Computer Science & Artificial Intelligence">Computer Science & Artificial Intelligence</option>
                      <option value="Civil Engineering">Civil Engineering</option>
                      <option value="Electrical Engineering">Electrical Engineering</option>
                      <option value="Mechanical Engineering">Mechanical Engineering</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Electronics & Communication">Electronics & Communication</option>
                      <option value="Chemical Engineering">Chemical Engineering</option>
                    </select>
                    {errors.branch && <div className="invalid-feedback">{errors.branch}</div>}
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Year *</label>
                    <select
                      className={`form-select ${errors.year ? 'is-invalid' : ''}`}
                      name="year"
                      value={formData.year}
                      onChange={handleInputChange}
                    >
                      <option value="">Select Year</option>
                      <option value="1st">1st Year</option>
                      <option value="2nd">2nd Year</option>
                      <option value="3rd">3rd Year</option>
                      <option value="4th">4th Year</option>
                    </select>
                    {errors.year && <div className="invalid-feedback">{errors.year}</div>}
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">CGPA *</label>
                    <input
                      type="number"
                      className={`form-control ${errors.cgpa ? 'is-invalid' : ''}`}
                      name="cgpa"
                      value={formData.cgpa}
                      onChange={handleInputChange}
                      placeholder="Enter your CGPA (0-10)"
                      min="0"
                      max="10"
                      step="0.1"
                    />
                    {errors.cgpa && <div className="invalid-feedback">{errors.cgpa}</div>}
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Backlogs</label>
                    <input
                      type="number"
                      className="form-control"
                      name="backlogs"
                      value={formData.backlogs}
                      onChange={handleInputChange}
                      placeholder="Number of backlogs"
                      min="0"
                    />
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Phone *</label>
                    <input
                      type="tel"
                      className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter your phone number"
                    />
                    {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter your email"
                    />
                    {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                  </div>
                  
                  <div className="col-12 mb-3">
                    <label className="form-label">Skills *</label>
                    <input
                      type="text"
                      className={`form-control ${errors.skills ? 'is-invalid' : ''}`}
                      value={formData.skills.join(', ')}
                      onChange={handleSkillsChange}
                      placeholder="Enter your skills separated by commas (e.g., JavaScript, React, Node.js)"
                    />
                    <div className="form-text">Separate multiple skills with commas</div>
                    {errors.skills && <div className="invalid-feedback">{errors.skills}</div>}
                  </div>
                </div>
              </div>

              {/* Resume Section */}
              <div className="mb-4">
                <h6 className="mb-3">
                  <i className="bi bi-file-earmark-text me-2"></i>
                  Resume
                </h6>
                
                {studentProfile?.resume && (
                  <div className="alert alert-success mb-3">
                    <i className="bi bi-check-circle me-2"></i>
                    <strong>Current Resume:</strong> {studentProfile.resume}
                  </div>
                )}
                
                <div className="mb-3">
                  <label className="form-label fw-semibold">Choose Option:</label>
                  <div className="d-flex gap-3 mb-3">
                    {studentProfile?.resume && (
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="resumeOption"
                          id="useCurrent"
                          value="current"
                          checked={formData.resumeOption === 'current'}
                          onChange={handleInputChange}
                        />
                        <label className="form-check-label" htmlFor="useCurrent">
                          <i className="bi bi-check-circle text-success me-1"></i>
                          Use Current Resume
                        </label>
                      </div>
                    )}
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="resumeOption"
                        id="uploadNew"
                        value="new"
                        checked={formData.resumeOption === 'new'}
                        onChange={handleInputChange}
                      />
                      <label className="form-check-label" htmlFor="uploadNew">
                        <i className="bi bi-upload text-primary me-1"></i>
                        Upload New Resume
                      </label>
                    </div>
                  </div>
                  
                  {formData.resumeOption === 'new' && (
                    <div>
                      <input
                        type="file"
                        className={`form-control ${errors.resumeFile ? 'is-invalid' : ''}`}
                        accept=".pdf,.doc,.docx"
                        onChange={handleResumeChange}
                      />
                      <div className="form-text">
                        Accepted formats: PDF, DOC, DOCX (Max size: 5MB)
                      </div>
                      {errors.resumeFile && <div className="invalid-feedback">{errors.resumeFile}</div>}
                    </div>
                  )}
                </div>
              </div>

              {/* Cover Letter */}
              <div className="mb-4">
                <h6 className="mb-3">
                  <i className="bi bi-envelope me-2"></i>
                  Cover Letter (Optional)
                </h6>
                <textarea
                  className="form-control"
                  name="coverLetter"
                  value={formData.coverLetter}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Tell us why you're interested in this position..."
                />
              </div>
            </div>
            
            <div className="modal-footer" style={{ 
              flexShrink: 0,
              padding: '1rem'
            }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Submitting...
                  </>
                ) : (
                  <>
                    <i className="bi bi-send me-2"></i>
                    Submit Application
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default JobApplicationForm;
