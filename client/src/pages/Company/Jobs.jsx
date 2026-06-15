import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';
import { getBranchOptions } from '../../utils/branchOptions';

const CompanyJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'Full Time',
    location: '',
    salary: '',
    eligibility: {
      minCGPA: 6.0,
      branches: [],
      skills: []
    },
    deadline: '',
    driveDate: '',
    status: 'Active',
    positionsAvailable: 1
  });
  const [skillsInput, setSkillsInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      console.log('Fetching company jobs...');
      const response = await companyAPI.getJobs();
      console.log('Jobs API response:', response.data);
      
      if (response.data.success) {
        console.log('Jobs data:', response.data.data);
        setJobs(response.data.data.jobs || []);
      } else {
        console.error('Jobs fetch failed:', response.data.message);
        setError(response.data.message || 'Failed to load jobs');
      }
    } catch (err) {
      setError('Failed to load jobs');
      console.error('Jobs error:', err);
      console.error('Error response:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = () => {
    setFormData({
      title: '',
      description: '',
      type: 'Full Time',
      location: '',
      salary: '',
      eligibility: {
        minCGPA: 6.0,
        branches: [],
        skills: []
      },
      deadline: '',
      driveDate: '',
      status: 'Active',
      positionsAvailable: 1
    });
    setSkillsInput('');
    setShowCreateModal(true);
  };

  const handleEditJob = (job) => {
    setSelectedJob(job);
    setFormData({
      title: job.title,
      description: job.description,
      type: job.type,
      location: job.location,
      salary: job.salary,
      eligibility: job.eligibility || {
        minCGPA: 6.0,
        branches: [],
        skills: []
      },
      deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '',
      driveDate: job.driveDate ? new Date(job.driveDate).toISOString().split('T')[0] : '',
      status: job.status
    });
    setSkillsInput(job.eligibility?.skills?.join(', ') || '');
    setShowEditModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('eligibility.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        eligibility: {
          ...prev.eligibility,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleBranchChange = (branch) => {
    const branches = formData.eligibility.branches || [];
    if (branches.includes(branch)) {
      // Remove branch if already selected
      setFormData(prev => ({
        ...prev,
        eligibility: {
          ...prev.eligibility,
          branches: branches.filter(b => b !== branch)
        }
      }));
    } else {
      // Add branch if not selected
      setFormData(prev => ({
        ...prev,
        eligibility: {
          ...prev.eligibility,
          branches: [...branches, branch]
        }
      }));
    }
  };

  
  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Submitting job data:', formData);
    
    // Validate required fields
    if (formData.eligibility.branches.length === 0) {
      toast.error('Please add at least one eligible branch');
      return;
    }
    
    setSaving(true);

    try {
      let response;
      if (showCreateModal) {
        console.log('Creating new job...');
        response = await companyAPI.createJob(formData);
      } else {
        console.log('Updating job:', selectedJob._id);
        response = await companyAPI.updateJob(selectedJob._id, formData);
      }
      
      console.log('Job API response:', response.data);
      
      if (response.data.success) {
        toast.success(`Job ${showCreateModal ? 'created' : 'updated'} successfully!`);
        setShowCreateModal(false);
        setShowEditModal(false);
        setSelectedJob(null);
        fetchJobs();
      }
    } catch (err) {
      console.error('Job submission error:', err);
      console.error('Error response:', err.response?.data);
      const message = err.response?.data?.message || 'Failed to save job';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job? This action cannot be undone.')) {
      return;
    }

    setDeleting(jobId);
    try {
      const response = await companyAPI.deleteJob(jobId);
      if (response.data.success) {
        toast.success('Job deleted successfully');
        setJobs(prev => prev.filter(job => job._id !== jobId));
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete job';
      toast.error(message);
    } finally {
      setDeleting(null);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      Active: 'success',
      Closed: 'danger',
      Draft: 'warning'
    };
    return `bg-${colors[status] || 'secondary'}`;
  };

  const getJobTypeOptions = () => [
    'Full Time', 'Part Time', 'Internship', 'Contract'
  ];


  if (loading) {
    return <LoadingSpinner text="Loading jobs..." />;
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <i className="bi bi-exclamation-triangle me-2"></i>
        {error}
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Job Postings</h2>
        <button className="btn btn-primary" onClick={handleCreateJob}>
          <i className="bi bi-plus-circle me-2"></i>Create New Job
        </button>
      </div>

      {/* Jobs Grid */}
      {jobs.length > 0 ? (
        <div className="row">
          {jobs.map((job) => (
            <div key={job._id} className="col-lg-6 mb-4">
              <div className={`card h-100 ${job.status === 'Closed' ? 'border-danger' : ''}`}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="card-title text-primary mb-1">{job.title}</h5>
                      <h6 className="card-subtitle mb-2 text-muted">
                        <i className="bi bi-geo-alt me-2"></i>{job.location}
                      </h6>
                    </div>
                    <div className="text-end">
                      <span className={`badge ${getStatusBadge(job.status)}`}>
                        {job.status}
                      </span>
                    </div>
                  </div>

                  <p className="card-text text-muted small mb-3">
                    {job.description?.substring(0, 150)}...
                  </p>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">Package</small>
                      <strong className="text-success">{job.salary}</strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Type</small>
                      <span className="badge bg-secondary">{job.type}</span>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">Min CGPA</small>
                      <strong>{job.eligibility?.minCGPA || 'N/A'}</strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Applications</small>
                      <strong>{job.applicationCount || 0}</strong>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">Deadline</small>
                      <strong>
                        {job.deadline ? 
                          new Date(job.deadline).toLocaleDateString() : 
                          'Not specified'
                        }
                      </strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Drive Date</small>
                      <strong>
                        {job.driveDate ? 
                          new Date(job.driveDate).toLocaleDateString() : 
                          'Not specified'
                        }
                      </strong>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-muted small">
                      Posted on {new Date(job.createdAt).toLocaleDateString()}
                    </div>
                    <div className="btn-group btn-group-sm">
                      <button
                        className="btn btn-outline-primary"
                        onClick={() => handleEditJob(job)}
                        title="Edit Job"
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-outline-info"
                        title="View Applicants"
                      >
                        <i className="bi bi-people"></i>
                      </button>
                      <button
                        className="btn btn-outline-danger"
                        onClick={() => handleDeleteJob(job._id)}
                        disabled={deleting === job._id}
                        title="Delete Job"
                      >
                        {deleting === job._id ? (
                          <span className="spinner-border spinner-border-sm"></span>
                        ) : (
                          <i className="bi bi-trash"></i>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5">
          <i className="bi bi-briefcase display-1 text-muted"></i>
          <h4 className="mt-3 text-muted">No job postings yet</h4>
          <p className="text-muted mb-4">Create your first job posting to start recruiting talent.</p>
          <button className="btn btn-primary" onClick={handleCreateJob}>
            <i className="bi bi-plus-circle me-2"></i>Create Your First Job
          </button>
        </div>
      )}

      {/* Create/Edit Job Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {showCreateModal ? 'Create New Job' : 'Edit Job'}
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => {
                    setShowCreateModal(false);
                    setShowEditModal(false);
                    setSelectedJob(null);
                  }}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-12">
                      <label htmlFor="title" className="form-label">Job Title</label>
                      <input
                        type="text"
                        className="form-control"
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="type" className="form-label">Job Type</label>
                      <select
                        className="form-select"
                        id="type"
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                        required
                      >
                        {getJobTypeOptions().map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="location" className="form-label">Location</label>
                      <input
                        type="text"
                        className="form-control"
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="salary" className="form-label">Package</label>
                      <input
                        type="text"
                        className="form-control"
                        id="salary"
                        name="salary"
                        value={formData.salary}
                        onChange={handleChange}
                        placeholder="e.g., 8-12 LPA"
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="positionsAvailable" className="form-label">Number of Positions</label>
                      <input
                        type="number"
                        className="form-control"
                        id="positionsAvailable"
                        name="positionsAvailable"
                        value={formData.positionsAvailable}
                        onChange={handleChange}
                        min="1"
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="status" className="form-label">Status</label>
                      <select
                        className="form-select"
                        id="status"
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                      >
                        <option value="Active">Active</option>
                        <option value="Draft">Draft</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="deadline" className="form-label">Application Deadline</label>
                      <input
                        type="date"
                        className="form-control"
                        id="deadline"
                        name="deadline"
                        value={formData.deadline}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="driveDate" className="form-label">Drive Date</label>
                      <input
                        type="date"
                        className="form-control"
                        id="driveDate"
                        name="driveDate"
                        value={formData.driveDate}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="col-12">
                      <label htmlFor="description" className="form-label">Job Description</label>
                      <textarea
                        className="form-control"
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="4"
                        required
                      ></textarea>
                    </div>
                    
                    <div className="col-12">
                      <h6 className="mt-3 mb-3">Eligibility Criteria</h6>
                    </div>
                    
                    <div className="col-md-4">
                      <label htmlFor="minCGPA" className="form-label">Minimum CGPA</label>
                      <input
                        type="number"
                        className="form-control"
                        id="minCGPA"
                        name="eligibility.minCGPA"
                        value={formData.eligibility.minCGPA}
                        onChange={handleChange}
                        step="0.1"
                        min="0"
                        max="10"
                        required
                      />
                    </div>
                    
                    <div className="col-md-12">
                      <label className="form-label">Eligible Branches</label>
                      <div className="border rounded p-3" style={{maxHeight: '200px', overflowY: 'auto'}}>
                        <div className="row">
                          {getBranchOptions().map(branch => (
                            <div key={branch} className="col-md-6 mb-2">
                              <div className="form-check">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  id={`branch-${branch}`}
                                  checked={formData.eligibility.branches.includes(branch)}
                                  onChange={() => handleBranchChange(branch)}
                                />
                                <label 
                                  className="form-check-label" 
                                  htmlFor={`branch-${branch}`}
                                  style={{fontSize: '0.875rem'}}
                                >
                                  {branch}
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      {formData.eligibility.branches.length === 0 && (
                        <small className="text-danger">Please select at least one branch</small>
                      )}
                    </div>
                    
                    <div className="col-md-12">
                      <label htmlFor="skills" className="form-label">Required Skills</label>
                      <input
                        type="text"
                        className="form-control"
                        id="skills"
                        name="skills"
                        value={skillsInput}
                        onChange={(e) => {
                          const value = e.target.value;
                          setSkillsInput(value);

                          const skillsArray = value
                            .split(',')
                            .map(skill => skill.trim())
                            .filter(skill => skill.length > 0);

                          setFormData(prev => ({
                            ...prev,
                            eligibility: {
                              ...prev.eligibility,
                              skills: skillsArray
                            }
                          }));
                        }}
                        placeholder="Enter skills separated by commas"
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => {
                      setShowCreateModal(false);
                      setShowEditModal(false);
                      setSelectedJob(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        {showCreateModal ? 'Creating...' : 'Updating...'}
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check me-2"></i>
                        {showCreateModal ? 'Create Job' : 'Update Job'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyJobs;
