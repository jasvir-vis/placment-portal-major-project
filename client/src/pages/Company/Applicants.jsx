import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const CompanyApplicants = () => {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    jobId: '',
    status: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  useEffect(() => {
    fetchApplications();
    fetchJobs();
  }, [filters]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      console.log('Fetching company applications...');
      const response = await companyAPI.getAllApplications(filters);
      console.log('Applications API response:', response.data);
      
      if (response.data.success) {
        console.log('Applications data:', response.data.data);
        if (response.data.data.applications && response.data.data.applications.length > 0) {
          console.log('First application structure:', response.data.data.applications[0]);
          console.log('Student data structure:', response.data.data.applications[0].studentId);
        }
        setApplications(response.data.data.applications || []);
        setPagination(response.data.data.pagination || null);
      } else {
        console.error('Applications fetch failed:', response.data.message);
        setError(response.data.message || 'Failed to load applications');
      }
    } catch (err) {
      setError('Failed to load applications');
      console.error('Applications error:', err);
      console.error('Error response:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async () => {
    try {
      console.log('Fetching jobs for dropdown...');
      const response = await companyAPI.getJobs();
      console.log('Jobs API response:', response.data);
      
      if (response.data.success) {
        console.log('Jobs data:', response.data.data);
        setJobs(response.data.data.jobs || []);
      } else {
        console.error('Jobs fetch failed:', response.data.message);
      }
    } catch (err) {
      console.error('Jobs error:', err);
      console.error('Error response:', err.response?.data);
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

  const handleStatusUpdate = async (applicationId, status) => {
    try {
      setUpdatingStatus(applicationId);
      console.log(`Updating application ${applicationId} status to: ${status}`);
      const response = await companyAPI.updateApplicationStatus(applicationId, { status });
      console.log('Status update response:', response.data);
      
      if (response.data.success) {
        toast.success(`Application ${status} successfully`);
        setApplications(prev => prev.map(app => 
          app._id === applicationId ? { ...app, status } : app
        ));
      } else {
        console.error('Status update failed:', response.data.message);
        toast.error(response.data.message || 'Failed to update status');
      }
    } catch (err) {
      console.error('Status update error:', err);
      const message = err.response?.data?.message || 'Failed to update status';
      toast.error(message);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      applied: 'primary',
      shortlisted: 'warning',
      selected: 'success',
      rejected: 'danger'
    };
    return `bg-${colors[status] || 'secondary'}`;
  };

  const getCGPABadge = (cgpa) => {
    if (cgpa >= 8.0) return 'bg-success';
    if (cgpa >= 7.0) return 'bg-info';
    if (cgpa >= 6.0) return 'bg-warning';
    return 'bg-danger';
  };

  const handleDownloadResume = async (studentId) => {
    try {
      const response = await companyAPI.downloadResume(studentId);
      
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

  const getEligibilityMatch = (student, job) => {
    if (!student || !job || !job.eligibility) return { match: false, cgpaMatch: false, branchMatch: false };
    
    const cgpaMatch = student.cgpa >= (job.eligibility.minCGPA || 0);
    const branchMatch = !job.eligibility.branches?.length || 
                        job.eligibility.branches.includes(student.branch);
    
    return {
      match: cgpaMatch && branchMatch,
      cgpaMatch,
      branchMatch
    };
  };

  if (loading) {
    return <LoadingSpinner text="Loading applicants..." />;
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
        <h2 className="mb-0">All Applicants</h2>
        <div className="text-muted">
          <i className="bi bi-people me-2"></i>
          {pagination?.total || 0} applicants
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label htmlFor="jobId" className="form-label">Filter by Job</label>
              <select
                className="form-select"
                id="jobId"
                name="jobId"
                value={filters.jobId}
                onChange={handleFilterChange}
              >
                <option value="">All Jobs</option>
                {jobs.map(job => (
                  <option key={job._id} value={job._id}>{job.title}</option>
                ))}
              </select>
            </div>
            
            <div className="col-md-4">
              <label htmlFor="status" className="form-label">Filter by Status</label>
              <select
                className="form-select"
                id="status"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <option value="">All Statuses</option>
                <option value="applied">Applied</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="selected">Selected</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            
            <div className="col-md-4 d-flex align-items-end">
              <button 
                className="btn btn-outline-secondary me-2"
                onClick={() => setFilters({ jobId: '', status: '', page: 1, limit: 10 })}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>Reset
              </button>
              <button className="btn btn-primary" onClick={fetchApplications}>
                <i className="bi bi-search me-2"></i>Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Applications Table */}
      <div className="card">
        <div className="card-body">
          {applications.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Job</th>
                    <th>CGPA</th>
                    <th>Branch</th>
                    <th>Eligibility</th>
                    <th>Status</th>
                    <th>Applied On</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((application) => {
                    const eligibility = getEligibilityMatch(application.studentId, application.jobId);
                    return (
                      <tr key={application._id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                              {application.studentId?.userId?.name?.charAt(0).toUpperCase() || 'S'}
                            </div>
                            <div>
                              <div className="fw-semibold">{application.studentId?.userId?.name || 'N/A'}</div>
                              <small className="text-muted">{application.studentId?.rollNumber || 'N/A'}</small>
                              <div className="text-muted small">{application.studentId?.phone || 'No phone'}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>
                            <div className="fw-semibold">{application.jobId?.title || 'N/A'}</div>
                            <small className="text-muted">{application.jobId?.type}</small>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${getCGPABadge(application.studentId?.cgpa)}`}>
                            {application.studentId?.cgpa || 'N/A'}
                          </span>
                        </td>
                        <td>{application.studentId?.branch || 'N/A'}</td>
                        <td>
                          <div>
                            <span className={`badge ${eligibility.match ? 'bg-success' : 'bg-danger'} me-1`}>
                              {eligibility.match ? 'Match' : 'No Match'}
                            </span>
                            <div className="small text-muted">
                              CGPA: {eligibility.cgpaMatch ? '✓' : '✗'} | 
                              Branch: {eligibility.branchMatch ? '✓' : '✗'}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadge(application.status)}`}>
                            {application.status}
                          </span>
                        </td>
                        <td>
                          <div>
                            <div>{new Date(application.appliedAt).toLocaleDateString()}</div>
                            <small className="text-muted">
                              {new Date(application.appliedAt).toLocaleTimeString()}
                            </small>
                          </div>
                        </td>
                        <td>
                          <div className="btn-group btn-group-sm">
                            <button
                              className="btn btn-outline-primary"
                              onClick={() => setSelectedApplication(application)}
                              title="View Details"
                            >
                              <i className="bi bi-eye"></i>
                            </button>
                            <button
                              className="btn btn-outline-info"
                              title="Download Resume"
                              onClick={() => handleDownloadResume(application.studentId?._id)}
                              disabled={!application.studentId?._id}
                            >
                              <i className="bi bi-download"></i>
                            </button>
                            {application.status === 'applied' && (
                              <>
                                <button
                                  className="btn btn-warning"
                                  onClick={() => handleStatusUpdate(application._id, 'shortlisted')}
                                  disabled={updatingStatus === application._id}
                                  title="Shortlist"
                                >
                                  {updatingStatus === application._id ? (
                                    <span className="spinner-border spinner-border-sm"></span>
                                  ) : (
                                    <i className="bi bi-star"></i>
                                  )}
                                </button>
                                <button
                                  className="btn btn-danger"
                                  onClick={() => handleStatusUpdate(application._id, 'rejected')}
                                  disabled={updatingStatus === application._id}
                                  title="Reject"
                                >
                                  <i className="bi bi-x-circle"></i>
                                </button>
                              </>
                            )}
                            {application.status === 'shortlisted' && (
                              <>
                                <button
                                  className="btn btn-success"
                                  onClick={() => handleStatusUpdate(application._id, 'selected')}
                                  disabled={updatingStatus === application._id}
                                  title="Select"
                                >
                                  {updatingStatus === application._id ? (
                                    <span className="spinner-border spinner-border-sm"></span>
                                  ) : (
                                    <i className="bi bi-trophy"></i>
                                  )}
                                </button>
                                <button
                                  className="btn btn-danger"
                                  onClick={() => handleStatusUpdate(application._id, 'rejected')}
                                  disabled={updatingStatus === application._id}
                                  title="Reject"
                                >
                                  <i className="bi bi-x-circle"></i>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-5">
              <i className="bi bi-people display-1 text-muted"></i>
              <h5 className="mt-3 text-muted">No applicants found</h5>
              <p className="text-muted">Try adjusting your filters or check back later for new applications.</p>
            </div>
          )}
        </div>
      </div>

      {/* Application Details Modal */}
      {selectedApplication && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Applicant Details</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setSelectedApplication(null)}
                ></button>
              </div>
              <div className="modal-body">
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                {/* Debug: Log the selected application data */}
                {console.log('Selected Application Data:', selectedApplication)}
                {console.log('Student Data:', selectedApplication.studentId)}
                {console.log('Job Data:', selectedApplication.jobId)}
                <div className="row">
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Student Information</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>Name:</strong></td>
                        <td>{selectedApplication.studentId?.userId?.name}</td>
                      </tr>
                      <tr>
                        <td><strong>Roll Number:</strong></td>
                        <td>{selectedApplication.studentId?.rollNumber}</td>
                      </tr>
                      <tr>
                        <td><strong>Branch:</strong></td>
                        <td>{selectedApplication.studentId?.branch}</td>
                      </tr>
                      <tr>
                        <td><strong>Year:</strong></td>
                        <td>{selectedApplication.studentId?.year}</td>
                      </tr>
                      <tr>
                        <td><strong>CGPA:</strong></td>
                        <td>
                          <span className={`badge ${getCGPABadge(selectedApplication.studentId?.cgpa)}`}>
                            {selectedApplication.studentId?.cgpa}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td><strong>Backlogs:</strong></td>
                        <td>{selectedApplication.studentId?.backlogs || 0}</td>
                      </tr>
                      <tr>
                        <td><strong>Phone:</strong></td>
                        <td>{selectedApplication.studentId?.phone || 'Not provided'}</td>
                      </tr>
                      <tr>
                        <td><strong>Email:</strong></td>
                        <td>{selectedApplication.studentId?.userId?.email}</td>
                      </tr>
                      <tr>
                        <td><strong>Location:</strong></td>
                        <td>{selectedApplication.studentId?.address || 'Not provided'}</td>
                      </tr>
                    </table>
                  </div>
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Job Information</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>Job Title:</strong></td>
                        <td>{selectedApplication.jobId?.title}</td>
                      </tr>
                      <tr>
                        <td><strong>Type:</strong></td>
                        <td>{selectedApplication.jobId?.type}</td>
                      </tr>
                      <tr>
                        <td><strong>Location:</strong></td>
                        <td>{selectedApplication.jobId?.location}</td>
                      </tr>
                      <tr>
                        <td><strong>Package:</strong></td>
                        <td className="text-success">{selectedApplication.jobId?.salary}</td>
                      </tr>
                      <tr>
                        <td><strong>Status:</strong></td>
                        <td>
                          <span className={`badge ${getStatusBadge(selectedApplication.status)}`}>
                            {selectedApplication.status}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td><strong>Applied:</strong></td>
                        <td>{new Date(selectedApplication.appliedAt).toLocaleString()}</td>
                      </tr>
                    </table>
                    
                    <div className="mt-3">
                      <h6 className="text-primary mb-2">Eligibility Check</h6>
                      {(() => {
                        const eligibility = getEligibilityMatch(selectedApplication.studentId, selectedApplication.jobId);
                        return (
                          <div className="alert alert-info">
                            <div className="d-flex justify-content-between">
                              <span>CGPA Match:</span>
                              <span className={`badge ${eligibility.cgpaMatch ? 'bg-success' : 'bg-danger'}`}>
                                {selectedApplication.studentId?.cgpa} &gt;= {selectedApplication.jobId?.eligibility?.minCGPA || 0}
                              </span>
                            </div>
                            <div className="d-flex justify-content-between">
                              <span>Branch Match:</span>
                              <span className={`badge ${eligibility.branchMatch ? 'bg-success' : 'bg-danger'}`}>
                                {eligibility.branchMatch ? 'Eligible' : 'Not Eligible'}
                              </span>
                            </div>
                            <div className="d-flex justify-content-between mt-2">
                              <span>Overall:</span>
                              <span className={`badge ${eligibility.match ? 'bg-success' : 'bg-danger'}`}>
                                {eligibility.match ? 'Eligible' : 'Not Eligible'}
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
                
                <div className="mt-3">
                  <h6 className="text-primary mb-2">Skills</h6>
                  <div>
                    {selectedApplication.studentId?.skills?.length > 0 ? (
                      selectedApplication.studentId.skills.map((skill, index) => (
                        <span key={index} className="badge bg-light text-dark me-2">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted">No skills listed</span>
                    )}
                  </div>
                </div>
                
                <div className="mt-3">
                  <h6 className="text-primary mb-2">Application Timeline</h6>
                  <div className="timeline">
                    <div className="d-flex align-items-center mb-2">
                      <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3" style={{width: '30px', height: '30px'}}>
                        <i className="bi bi-send"></i>
                      </div>
                      <div>
                        <strong>Applied:</strong> {new Date(selectedApplication.appliedAt).toLocaleString()}
                      </div>
                    </div>
                    
                    {selectedApplication.rounds?.map((round, index) => (
                      <div key={index} className="d-flex align-items-center mb-2">
                        <div className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center me-3" style={{width: '30px', height: '30px'}}>
                          {index + 1}
                        </div>
                        <div>
                          <strong>{round.name}:</strong> {round.status} - {new Date(round.date).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setSelectedApplication(null)}
                >
                  Close
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={() => handleDownloadResume(selectedApplication.studentId?._id)}
                  disabled={!selectedApplication.studentId?._id}
                >
                  <i className="bi bi-download me-2"></i>Download Resume
                </button>
                <div className="btn-group ms-2">
                  {selectedApplication.status === 'applied' && (
                    <>
                      <button 
                        className="btn btn-warning"
                        onClick={() => {
                          handleStatusUpdate(selectedApplication._id, 'shortlisted');
                          setSelectedApplication(null);
                        }}
                        disabled={updatingStatus === selectedApplication._id}
                      >
                        <i className="bi bi-star me-1"></i>Shortlist
                      </button>
                      <button 
                        className="btn btn-danger"
                        onClick={() => {
                          handleStatusUpdate(selectedApplication._id, 'rejected');
                          setSelectedApplication(null);
                        }}
                        disabled={updatingStatus === selectedApplication._id}
                      >
                        <i className="bi bi-x-circle me-1"></i>Reject
                      </button>
                    </>
                  )}
                  {selectedApplication.status === 'shortlisted' && (
                    <>
                      <button 
                        className="btn btn-success"
                        onClick={() => {
                          handleStatusUpdate(selectedApplication._id, 'selected');
                          setSelectedApplication(null);
                        }}
                        disabled={updatingStatus === selectedApplication._id}
                      >
                        <i className="bi bi-trophy me-1"></i>Select
                      </button>
                      <button 
                        className="btn btn-danger"
                        onClick={() => {
                          handleStatusUpdate(selectedApplication._id, 'rejected');
                          setSelectedApplication(null);
                        }}
                        disabled={updatingStatus === selectedApplication._id}
                      >
                        <i className="bi bi-x-circle me-1"></i>Reject
                      </button>
                    </>
                  )}
                </div>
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
    </div>
  );
};

export default CompanyApplicants;
