import React, { useState, useEffect } from 'react';
import { coordinatorAPI, companyAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const CoordinatorJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'Full Time',
    location: '',
    salary: '',
    deadline: '',
    driveDate: '',
    positionsAvailable: '',
    eligibility: {
      minCGPA: '',
      branches: '',
      maxBacklogs: '',
      skills: ''
    },
    requirements: '',
    benefits: '',
    selectionProcess: '',
    companyId: ''
  });

  useEffect(() => {
    fetchCompanies();
    fetchJobs();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await coordinatorAPI.getAllCompanies();
      if (response.data.success) {
        setCompanies(response.data.data || []);
      }
    } catch (err) {
      console.error('Companies error:', err);
    }
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await coordinatorAPI.getAllJobs();
      if (response.data.success) {
        setJobs(response.data.data?.jobs || []);
      }
    } catch (err) {
      setError('Failed to load jobs');
      console.error('Jobs error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      
      // Process comma-separated fields
      const processedData = {
        ...formData,
        branches: formData.eligibility.branches.split(',').map(b => b.trim()),
        skills: formData.eligibility.skills.split(',').map(s => s.trim()),
        requirements: formData.requirements.split(',').map(r => r.trim()),
        benefits: formData.benefits.split(',').map(b => b.trim()),
        selectionProcess: formData.selectionProcess.split(',').map(p => p.trim())
      };

      const response = await coordinatorAPI.createJob(processedData);
      if (response.data.success) {
        toast.success('Job created successfully!');
        setShowCreateModal(false);
        resetForm();
        fetchJobs();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create job');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateJob = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      
      // Process comma-separated fields
      const processedData = {
        ...formData,
        branches: formData.eligibility.branches.split(',').map(b => b.trim()),
        skills: formData.eligibility.skills.split(',').map(s => s.trim()),
        requirements: formData.requirements.split(',').map(r => r.trim()),
        benefits: formData.benefits.split(',').map(b => b.trim()),
        selectionProcess: formData.selectionProcess.split(',').map(p => p.trim())
      };

      const response = await coordinatorAPI.updateJob(selectedJob._id, processedData);
      if (response.data.success) {
        toast.success('Job updated successfully!');
        setShowEditModal(false);
        resetForm();
        fetchJobs();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update job');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditJob = (job) => {
    setSelectedJob(job);
    setFormData({
      title: job.title,
      description: job.description,
      type: job.type,
      location: job.location,
      salary: job.salary,
      deadline: job.deadline?.split('T')[0],
      driveDate: job.driveDate?.split('T')[0],
      positionsAvailable: job.positionsAvailable,
      eligibility: {
        minCGPA: job.eligibility?.minCGPA || '',
        branches: job.eligibility?.branches?.join(', ') || '',
        maxBacklogs: job.eligibility?.maxBacklogs || '',
        skills: job.eligibility?.skills?.join(', ') || ''
      },
      requirements: job.requirements?.join(', ') || '',
      benefits: job.benefits?.join(', ') || '',
      selectionProcess: job.selectionProcess?.join(', ') || '',
      companyId: job.companyId
    });
    setShowEditModal(true);
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        const response = await coordinatorAPI.deleteJob(jobId);
        if (response.data.success) {
          toast.success('Job deleted successfully!');
          fetchJobs();
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete job');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      type: 'Full Time',
      location: '',
      salary: '',
      deadline: '',
      driveDate: '',
      positionsAvailable: '',
      eligibility: {
        minCGPA: '',
        branches: '',
        maxBacklogs: '',
        skills: ''
      },
      requirements: '',
      benefits: '',
      selectionProcess: '',
      companyId: ''
    });
    setSelectedJob(null);
  };

  const getDeadlineColor = (deadline) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const daysLeft = Math.ceil((deadlineDate - now) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) return 'text-danger';
    if (daysLeft < 3) return 'text-warning';
    return 'text-success';
  };

  const getCompanyName = (companyId) => {
    const company = companies.find(c => c._id === companyId);
    return company ? company.name : 'Unknown Company';
  };

  if (loading) {
    return <LoadingSpinner text="Loading jobs..." />;
  }

  if (error) {
    return (
      <div className="container-fluid">
        <div className="alert alert-danger">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Job Management</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <i className="bi bi-plus-circle me-2"></i>Add Job
        </button>
      </div>

      {/* Jobs List */}
      {jobs.length > 0 ? (
        <div className="row">
          {jobs.map((job) => (
            <div key={job._id} className="col-lg-6 mb-4">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="card-title text-primary">{job.title}</h5>
                      <h6 className="card-subtitle mb-2 text-muted">
                        <i className="bi bi-building me-2"></i>{job.companyName || getCompanyName(job.companyId)}
                      </h6>
                    </div>
                    <span className="badge bg-info">
                      {job.type}
                    </span>
                  </div>

                  <div className="mb-3">
                    <p className="card-text">{job.description.substring(0, 150)}...</p>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">
                        <i className="bi bi-geo-alt me-1"></i>Location
                      </small>
                      <strong>{job.location}</strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">
                        <i className="bi bi-currency-dollar me-1"></i>Package
                      </small>
                      <strong className="text-success">{job.salary}</strong>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">
                        <i className="bi bi-calendar me-1"></i>Deadline
                      </small>
                      <strong className={getDeadlineColor(job.deadline)}>
                        {new Date(job.deadline).toLocaleDateString()}
                      </strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">
                        <i className="bi bi-people me-1"></i>Positions
                      </small>
                      <strong>{job.positionsAvailable}</strong>
                    </div>
                  </div>

                  {/* Eligibility Criteria */}
                  <div className="border-top pt-3 mb-3">
                    <h6 className="text-muted mb-2">Eligibility Criteria</h6>
                    <div className="row">
                      <div className="col-6">
                        <small className="text-muted">Min CGPA</small>
                        <div className="fw-semibold">{job.eligibility?.minCGPA || 'Not specified'}</div>
                      </div>
                      <div className="col-6">
                        <small className="text-muted">Max Backlogs</small>
                        <div className="fw-semibold">{job.eligibility?.maxBacklogs || 'Not specified'}</div>
                      </div>
                    </div>
                    {job.eligibility?.branches && job.eligibility.branches.length > 0 && (
                      <div className="mt-2">
                        <small className="text-muted">Branches</small>
                        <div className="mt-1">
                          {job.eligibility.branches.map((branch, index) => (
                            <span key={index} className="badge bg-light text-dark me-1">
                              {branch}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-muted small">
                      <i className="bi bi-calendar-check me-1"></i>
                      Drive: {new Date(job.driveDate).toLocaleDateString()}
                    </div>
                    <div>
                      <button 
                        className="btn btn-outline-primary btn-sm me-2"
                        onClick={() => handleEditJob(job)}
                      >
                        <i className="bi bi-pencil me-1"></i>Edit
                      </button>
                      <button 
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDeleteJob(job._id)}
                      >
                        <i className="bi bi-trash me-1"></i>Delete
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
          <h4 className="mt-3 text-muted">No Jobs Found</h4>
          <p className="text-muted">Start by adding your first job posting.</p>
        </div>
      )}

      {/* Create Job Modal */}
      {showCreateModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add New Job</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowCreateModal(false)}
                ></button>
              </div>
              <form onSubmit={handleCreateJob}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="companyId" className="form-label">Select Company *</label>
                      <select
                        className="form-select"
                        id="companyId"
                        name="companyId"
                        value={formData.companyId}
                        onChange={(e) => setFormData({...formData, companyId: e.target.value})}
                        required
                      >
                        <option value="">Select Company</option>
                        {companies.map((company) => (
                          <option key={company._id} value={company._id}>
                            {company.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="type" className="form-label">Job Type *</label>
                      <select
                        className="form-select"
                        id="type"
                        name="type"
                        value={formData.type}
                        onChange={(e) => setFormData({...formData, type: e.target.value})}
                        required
                      >
                        <option value="Full Time">Full Time</option>
                        <option value="Part Time">Part Time</option>
                        <option value="Internship">Internship</option>
                        <option value="Contract">Contract</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label htmlFor="title" className="form-label">Job Title *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="description" className="form-label">Description *</label>
                      <textarea
                        className="form-control"
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        rows="4"
                        required
                      ></textarea>
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="location" className="form-label">Location *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="salary" className="form-label">Package/Salary *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="salary"
                        name="salary"
                        value={formData.salary}
                        onChange={(e) => setFormData({...formData, salary: e.target.value})}
                        placeholder="e.g., 4-6 LPA"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="deadline" className="form-label">Application Deadline *</label>
                      <input
                        type="date"
                        className="form-control"
                        id="deadline"
                        name="deadline"
                        value={formData.deadline}
                        onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="driveDate" className="form-label">Drive Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        id="driveDate"
                        name="driveDate"
                        value={formData.driveDate}
                        onChange={(e) => setFormData({...formData, driveDate: e.target.value})}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="positionsAvailable" className="form-label">Positions Available *</label>
                      <input
                        type="number"
                        className="form-control"
                        id="positionsAvailable"
                        name="positionsAvailable"
                        value={formData.positionsAvailable}
                        onChange={(e) => setFormData({...formData, positionsAvailable: e.target.value})}
                        min="1"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="minCGPA" className="form-label">Min CGPA</label>
                      <input
                        type="number"
                        className="form-control"
                        id="minCGPA"
                        name="minCGPA"
                        value={formData.eligibility.minCGPA}
                        onChange={(e) => setFormData({
                          ...formData, 
                          eligibility: {...formData.eligibility, minCGPA: e.target.value}
                        })}
                        min="0"
                        max="10"
                        step="0.1"
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="maxBacklogs" className="form-label">Max Backlogs</label>
                      <input
                        type="number"
                        className="form-control"
                        id="maxBacklogs"
                        name="maxBacklogs"
                        value={formData.eligibility.maxBacklogs}
                        onChange={(e) => setFormData({
                          ...formData, 
                          eligibility: {...formData.eligibility, maxBacklogs: e.target.value}
                        })}
                        min="0"
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="branches" className="form-label">Eligible Branches</label>
                      <input
                        type="text"
                        className="form-control"
                        id="branches"
                        name="branches"
                        value={formData.eligibility.branches}
                        onChange={(e) => setFormData({
                          ...formData, 
                          eligibility: {...formData.eligibility, branches: e.target.value}
                        })}
                        placeholder="e.g., CSE, ECE, IT"
                      />
                      <small className="text-muted">Separate multiple branches with commas</small>
                    </div>
                    <div className="col-12">
                      <label htmlFor="skills" className="form-label">Required Skills</label>
                      <input
                        type="text"
                        className="form-control"
                        id="skills"
                        name="skills"
                        value={formData.eligibility.skills}
                        onChange={(e) => setFormData({
                          ...formData, 
                          eligibility: {...formData.eligibility, skills: e.target.value}
                        })}
                        placeholder="e.g., JavaScript, React, Node.js"
                      />
                      <small className="text-muted">Separate multiple skills with commas</small>
                    </div>
                    <div className="col-12">
                      <label htmlFor="requirements" className="form-label">Requirements</label>
                      <textarea
                        className="form-control"
                        id="requirements"
                        name="requirements"
                        value={formData.requirements}
                        onChange={(e) => setFormData({...formData, requirements: e.target.value})}
                        rows="3"
                        placeholder="e.g., BE/BTech, 60% marks, No active backlogs"
                      ></textarea>
                      <small className="text-muted">Separate multiple requirements with commas</small>
                    </div>
                    <div className="col-12">
                      <label htmlFor="benefits" className="form-label">Benefits</label>
                      <textarea
                        className="form-control"
                        id="benefits"
                        name="benefits"
                        value={formData.benefits}
                        onChange={(e) => setFormData({...formData, benefits: e.target.value})}
                        rows="3"
                        placeholder="e.g., Health insurance, Free meals, Transport"
                      ></textarea>
                      <small className="text-muted">Separate multiple benefits with commas</small>
                    </div>
                    <div className="col-12">
                      <label htmlFor="selectionProcess" className="form-label">Selection Process</label>
                      <textarea
                        className="form-control"
                        id="selectionProcess"
                        name="selectionProcess"
                        value={formData.selectionProcess}
                        onChange={(e) => setFormData({...formData, selectionProcess: e.target.value})}
                        rows="3"
                        placeholder="e.g., Written test, Technical interview, HR interview"
                      ></textarea>
                      <small className="text-muted">Separate multiple steps with commas</small>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Creating...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-plus-circle me-2"></i>
                        Create Job
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Job Modal */}
      {showEditModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Job</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowEditModal(false)}
                ></button>
              </div>
              <form onSubmit={handleUpdateJob}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="edit-companyId" className="form-label">Select Company *</label>
                      <select
                        className="form-select"
                        id="edit-companyId"
                        name="companyId"
                        value={formData.companyId}
                        onChange={(e) => setFormData({...formData, companyId: e.target.value})}
                        required
                      >
                        <option value="">Select Company</option>
                        {companies.map((company) => (
                          <option key={company._id} value={company._id}>
                            {company.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-type" className="form-label">Job Type *</label>
                      <select
                        className="form-select"
                        id="edit-type"
                        name="type"
                        value={formData.type}
                        onChange={(e) => setFormData({...formData, type: e.target.value})}
                        required
                      >
                        <option value="Full Time">Full Time</option>
                        <option value="Part Time">Part Time</option>
                        <option value="Internship">Internship</option>
                        <option value="Contract">Contract</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label htmlFor="edit-title" className="form-label">Job Title *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="edit-title"
                        name="title"
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="edit-description" className="form-label">Description *</label>
                      <textarea
                        className="form-control"
                        id="edit-description"
                        name="description"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        rows="4"
                        required
                      ></textarea>
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-location" className="form-label">Location *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="edit-location"
                        name="location"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-salary" className="form-label">Package/Salary *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="edit-salary"
                        name="salary"
                        value={formData.salary}
                        onChange={(e) => setFormData({...formData, salary: e.target.value})}
                        placeholder="e.g., 4-6 LPA"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-deadline" className="form-label">Application Deadline *</label>
                      <input
                        type="date"
                        className="form-control"
                        id="edit-deadline"
                        name="deadline"
                        value={formData.deadline}
                        onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-driveDate" className="form-label">Drive Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        id="edit-driveDate"
                        name="driveDate"
                        value={formData.driveDate}
                        onChange={(e) => setFormData({...formData, driveDate: e.target.value})}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-positionsAvailable" className="form-label">Positions Available *</label>
                      <input
                        type="number"
                        className="form-control"
                        id="edit-positionsAvailable"
                        name="positionsAvailable"
                        value={formData.positionsAvailable}
                        onChange={(e) => setFormData({...formData, positionsAvailable: e.target.value})}
                        min="1"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-minCGPA" className="form-label">Min CGPA</label>
                      <input
                        type="number"
                        className="form-control"
                        id="edit-minCGPA"
                        name="minCGPA"
                        value={formData.eligibility.minCGPA}
                        onChange={(e) => setFormData({
                          ...formData, 
                          eligibility: {...formData.eligibility, minCGPA: e.target.value}
                        })}
                        min="0"
                        max="10"
                        step="0.1"
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-maxBacklogs" className="form-label">Max Backlogs</label>
                      <input
                        type="number"
                        className="form-control"
                        id="edit-maxBacklogs"
                        name="maxBacklogs"
                        value={formData.eligibility.maxBacklogs}
                        onChange={(e) => setFormData({
                          ...formData, 
                          eligibility: {...formData.eligibility, maxBacklogs: e.target.value}
                        })}
                        min="0"
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="edit-branches" className="form-label">Eligible Branches</label>
                      <input
                        type="text"
                        className="form-control"
                        id="edit-branches"
                        name="branches"
                        value={formData.eligibility.branches}
                        onChange={(e) => setFormData({
                          ...formData, 
                          eligibility: {...formData.eligibility, branches: e.target.value}
                        })}
                        placeholder="e.g., CSE, ECE, IT"
                      />
                      <small className="text-muted">Separate multiple branches with commas</small>
                    </div>
                    <div className="col-12">
                      <label htmlFor="edit-skills" className="form-label">Required Skills</label>
                      <input
                        type="text"
                        className="form-control"
                        id="edit-skills"
                        name="skills"
                        value={formData.eligibility.skills}
                        onChange={(e) => setFormData({
                          ...formData, 
                          eligibility: {...formData.eligibility, skills: e.target.value}
                        })}
                        placeholder="e.g., JavaScript, React, Node.js"
                      />
                      <small className="text-muted">Separate multiple skills with commas</small>
                    </div>
                    <div className="col-12">
                      <label htmlFor="edit-requirements" className="form-label">Requirements</label>
                      <textarea
                        className="form-control"
                        id="edit-requirements"
                        name="requirements"
                        value={formData.requirements}
                        onChange={(e) => setFormData({...formData, requirements: e.target.value})}
                        rows="3"
                        placeholder="e.g., BE/BTech, 60% marks, No active backlogs"
                      ></textarea>
                      <small className="text-muted">Separate multiple requirements with commas</small>
                    </div>
                    <div className="col-12">
                      <label htmlFor="edit-benefits" className="form-label">Benefits</label>
                      <textarea
                        className="form-control"
                        id="edit-benefits"
                        name="benefits"
                        value={formData.benefits}
                        onChange={(e) => setFormData({...formData, benefits: e.target.value})}
                        rows="3"
                        placeholder="e.g., Health insurance, Free meals, Transport"
                      ></textarea>
                      <small className="text-muted">Separate multiple benefits with commas</small>
                    </div>
                    <div className="col-12">
                      <label htmlFor="edit-selectionProcess" className="form-label">Selection Process</label>
                      <textarea
                        className="form-control"
                        id="edit-selectionProcess"
                        name="selectionProcess"
                        value={formData.selectionProcess}
                        onChange={(e) => setFormData({...formData, selectionProcess: e.target.value})}
                        rows="3"
                        placeholder="e.g., Written test, Technical interview, HR interview"
                      ></textarea>
                      <small className="text-muted">Separate multiple steps with commas</small>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setShowEditModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Updating...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-pencil me-2"></i>
                        Update Job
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

export default CoordinatorJobs;
