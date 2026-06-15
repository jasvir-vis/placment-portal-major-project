import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    companyId: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplicationsModal, setShowApplicationsModal] = useState(false);
  const [jobApplications, setJobApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getJobs(filters);
      if (response.data.success) {
        setJobs(response.data.data.jobs);
        setPagination(response.data.data.pagination);
      }
    } catch (err) {
      setError('Failed to load jobs');
      console.error('Jobs error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      page: 1
    }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const getStatusBadge = (status) => {
    const colors = {
      active: 'success',
      closed: 'danger',
      draft: 'warning'
    };
    return `bg-${colors[status] || 'secondary'}`;
  };

  const getDeadlineColor = (deadline) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const daysLeft = Math.ceil((deadlineDate - now) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 3) return 'text-danger';
    if (daysLeft < 7) return 'text-warning';
    return 'text-success';
  };

  const handleViewApplications = async (jobId) => {
    try {
      setLoadingApplications(true);
      const response = await adminAPI.getApplications({ jobId });
      if (response.data.success) {
        setJobApplications(response.data.data.applications || []);
        setShowApplicationsModal(true);
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load applications';
      toast.error(message);
    } finally {
      setLoadingApplications(false);
    }
  };

  const formatDeadline = (deadline) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const daysLeft = Math.ceil((deadlineDate - now) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) return 'Expired';
    if (daysLeft === 0) return 'Today';
    if (daysLeft === 1) return 'Tomorrow';
    return `${daysLeft} days left`;
  };

  const getCGPABadge = (cgpa) => {
    if (cgpa >= 8.0) return 'bg-success';
    if (cgpa >= 7.0) return 'bg-info';
    if (cgpa >= 6.0) return 'bg-warning';
    return 'bg-danger';
  };

  const handleDownloadResume = async (studentId) => {
    try {
      const response = await adminAPI.downloadResume(studentId);
      
      // Check if the response is a direct file download (binary data) or JSON
      const contentType = response.headers['content-type'];
      
      if (contentType && contentType.includes('application/pdf')) {
        // Handle direct PDF download
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Resume.pdf';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        toast.success('Resume download started');
      } else if (response.data.success) {
        const { resumeUrl, filename, isUrl } = response.data.data;
        
        if (isUrl) {
          // Handle URL-based resume
          const link = document.createElement('a');
          link.href = resumeUrl;
          link.download = filename;
          link.target = '_blank';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          
          toast.success('Resume download started');
        } else {
          // Handle direct file URL
          const link = document.createElement('a');
          link.href = resumeUrl;
          link.download = filename;
          link.target = '_blank';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          
          toast.success('Resume download started');
        }
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to download resume';
      toast.error(message);
    }
  };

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
        <h2 className="mb-0">Job Management</h2>
        <div className="text-muted">
          <i className="bi bi-briefcase me-2"></i>
          {pagination?.total || 0} jobs found
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label htmlFor="status" className="form-label">Job Status</label>
              <select
                className="form-select"
                id="status"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="closed">Closed</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            
            <div className="col-md-4">
              <label htmlFor="companyId" className="form-label">Company</label>
              <select
                className="form-select"
                id="companyId"
                name="companyId"
                value={filters.companyId}
                onChange={handleFilterChange}
              >
                <option value="">All Companies</option>
                {/* This would be populated with actual companies */}
              </select>
            </div>
            
            <div className="col-md-4 d-flex align-items-end">
              <button 
                className="btn btn-outline-secondary me-2"
                onClick={() => setFilters({ status: '', companyId: '', page: 1, limit: 10 })}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>Reset
              </button>
              <button className="btn btn-primary" onClick={fetchJobs}>
                <i className="bi bi-search me-2"></i>Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="card">
        <div className="card-body">
          {jobs.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Job</th>
                    <th>Company</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Package</th>
                    <th>Deadline</th>
                    <th>Status</th>
                    <th>Applications</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job._id}>
                      <td>
                        <div>
                          <div className="fw-semibold">{job.title}</div>
                          <small className="text-muted">{job.description?.substring(0, 50)}...</small>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2" style={{width: '32px', height: '32px'}}>
                            {job.companyId?.companyName?.charAt(0) || 'C'}
                          </div>
                          <div>{job.companyId?.companyName || 'N/A'}</div>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-secondary">{job.type}</span>
                      </td>
                      <td>{job.location}</td>
                      <td>
                        <span className="text-success fw-semibold">{job.salary}</span>
                      </td>
                      <td>
                        <div className={getDeadlineColor(job.deadline)}>
                          {formatDeadline(job.deadline)}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadge(job.status)}`}>
                          {job.status}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-info">
                          {job.applicationCount || 0} applied
                        </span>
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => setSelectedJob(job)}
                            title="View Details"
                          >
                            <i className="bi bi-eye"></i>
                          </button>
                          <button
                            className="btn btn-outline-info"
                            title="View Applicants"
                            onClick={() => handleViewApplications(job._id)}
                          >
                            <i className="bi bi-people"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-5">
              <i className="bi bi-briefcase display-1 text-muted"></i>
              <h5 className="mt-3 text-muted">No jobs found</h5>
              <p className="text-muted">Try adjusting your filters or check back later.</p>
            </div>
          )}
        </div>
      </div>

      {/* Job Details Modal */}
      {selectedJob && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Job Details</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setSelectedJob(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6>Basic Information</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>Title:</strong></td>
                        <td>{selectedJob.title}</td>
                      </tr>
                      <tr>
                        <td><strong>Company:</strong></td>
                        <td>{selectedJob.companyId?.companyName}</td>
                      </tr>
                      <tr>
                        <td><strong>Type:</strong></td>
                        <td>{selectedJob.type}</td>
                      </tr>
                      <tr>
                        <td><strong>Location:</strong></td>
                        <td>{selectedJob.location}</td>
                      </tr>
                      <tr>
                        <td><strong>Package:</strong></td>
                        <td className="text-success">{selectedJob.salary}</td>
                      </tr>
                      <tr>
                        <td><strong>Status:</strong></td>
                        <td>
                          <span className={`badge ${getStatusBadge(selectedJob.status)}`}>
                            {selectedJob.status}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </div>
                  <div className="col-md-6">
                    <h6>Timeline</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>Posted:</strong></td>
                        <td>{new Date(selectedJob.createdAt).toLocaleDateString()}</td>
                      </tr>
                      <tr>
                        <td><strong>Deadline:</strong></td>
                        <td className={getDeadlineColor(selectedJob.deadline)}>
                          {new Date(selectedJob.deadline).toLocaleDateString()}
                        </td>
                      </tr>
                      <tr>
                        <td><strong>Drive Date:</strong></td>
                        <td>
                          {selectedJob.driveDate ? 
                            new Date(selectedJob.driveDate).toLocaleDateString() : 
                            'Not specified'
                          }
                        </td>
                      </tr>
                      <tr>
                        <td><strong>Applications:</strong></td>
                        <td>{selectedJob.applicationCount || 0}</td>
                      </tr>
                    </table>
                  </div>
                </div>
                
                <div className="mt-3">
                  <h6>Description</h6>
                  <p>{selectedJob.description}</p>
                </div>
                
                <div className="mt-3">
                  <h6>Eligibility Criteria</h6>
                  <div className="row">
                    <div className="col-md-4">
                      <strong>Min CGPA:</strong> {selectedJob.eligibility?.minCGPA || 'N/A'}
                    </div>
                    <div className="col-md-4">
                      <strong>Branches:</strong>
                      <div className="mt-1">
                        {selectedJob.eligibility?.branches?.map((branch, index) => (
                          <span key={index} className="badge bg-light text-dark me-1">
                            {branch}
                          </span>
                        )) || 'N/A'}
                      </div>
                    </div>
                    <div className="col-md-4">
                      <strong>Skills:</strong>
                      <div className="mt-1">
                        {selectedJob.eligibility?.skills?.map((skill, index) => (
                          <span key={index} className="badge bg-primary me-1">
                            {skill}
                          </span>
                        )) || 'No specific skills required'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setSelectedJob(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <nav>
            <ul className="pagination">
              <li className={`page-item ${pagination.page === 1 ? 'disabled' : ''}`}>
                <button 
                  className="page-link" 
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                >
                  Previous
                </button>
              </li>
              
              {[...Array(pagination.pages)].map((_, index) => (
                <li key={index} className={`page-item ${pagination.page === index + 1 ? 'active' : ''}`}>
                  <button 
                    className="page-link" 
                    onClick={() => handlePageChange(index + 1)}
                  >
                    {index + 1}
                  </button>
                </li>
              ))}
              
              <li className={`page-item ${pagination.page === pagination.pages ? 'disabled' : ''}`}>
                <button 
                  className="page-link" 
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}
    {/* Applications Modal */}
      {showApplicationsModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Job Applications</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowApplicationsModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                {loadingApplications ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2">Loading applications...</p>
                  </div>
                ) : jobApplications.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Roll Number</th>
                          <th>Branch</th>
                          <th>CGPA</th>
                          <th>Status</th>
                          <th>Applied On</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {jobApplications.map((application) => (
                          <tr key={application._id}>
                            <td>
                              <div className="d-flex align-items-center">
                                <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                                  {application.studentId?.userId?.name?.charAt(0).toUpperCase() || 'S'}
                                </div>
                                <div>
                                  <div className="fw-semibold">{application.studentId?.userId?.name || 'N/A'}</div>
                                  <small className="text-muted">{application.studentId?.userId?.email || 'N/A'}</small>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className="badge bg-secondary">{application.studentId?.rollNumber || 'N/A'}</span>
                            </td>
                            <td>{application.studentId?.branch || 'N/A'}</td>
                            <td>
                              <span className={`badge ${getCGPABadge(application.studentId?.cgpa)}`}>
                                {application.studentId?.cgpa || 'N/A'}
                              </span>
                            </td>
                            <td>
                              <span className={`badge ${getStatusBadge(application.status)}`}>
                                {application.status}
                              </span>
                            </td>
                            <td>
                              <small>{new Date(application.appliedAt).toLocaleDateString()}</small>
                              <br />
                              <small className="text-muted">{new Date(application.appliedAt).toLocaleTimeString()}</small>
                            </td>
                            <td>
                              <button
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => handleDownloadResume(application.studentId?._id)}
                                title="Download Resume"
                                disabled={!application.studentId?._id}
                              >
                                <i className="bi bi-download"></i>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <i className="bi bi-people display-1 text-muted"></i>
                    <h5 className="mt-3 text-muted">No Applications Found</h5>
                    <p className="text-muted">No students have applied to this job yet.</p>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowApplicationsModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminJobs;
