import React, { useState, useEffect } from 'react';
import { studentAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';
import JobApplicationForm from '../../components/JobApplicationForm';

const StudentJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState(null);
  const [applyingJob, setApplyingJob] = useState(null);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicationJob, setApplicationJob] = useState(null);
  const [companyDetails, setCompanyDetails] = useState(null);
  const [loadingCompany, setLoadingCompany] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      console.log('Fetching student jobs with filters:', filters);
      const response = await studentAPI.getJobs(filters);
      console.log('Student jobs API response:', response.data);
      
      if (response.data.success) {
        console.log('Student jobs data:', response.data.data);
        console.log('Jobs found:', response.data.data.jobs?.length || 0);
        setJobs(response.data.data.jobs || []);
        setPagination(response.data.data.pagination || null);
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

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      page: 1 // Reset to first page on filter change
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleApplyJob = (job) => {
    console.log('handleApplyJob called with job:', job);
    setApplicationJob(job);
    setShowApplicationForm(true);
    console.log('showApplicationForm set to true, applicationJob:', job);
  };

  const handleApplicationSubmit = (applicationData) => {
    // Refresh jobs to update applied status
    fetchJobs();
    setApplyingJob(null);
  };

  const handleApplicationFormClose = () => {
    setShowApplicationForm(false);
    setApplicationJob(null);
    setApplyingJob(null);
  };

  const handleViewCompanyDetails = async (companyId) => {
    try {
      console.log('Viewing company details for:', companyId);
      setLoadingCompany(true);
      
      // First, try to find the company in the already loaded jobs
      const jobWithCompany = jobs.find(job => job.companyId && job.companyId._id === companyId);
      
      if (jobWithCompany && jobWithCompany.companyId) {
        console.log('Using populated company data from job:', jobWithCompany.companyId);
        setCompanyDetails(jobWithCompany.companyId);
        setLoadingCompany(false);
        return;
      }
      
      // If not found in jobs, fetch from API
      console.log('Fetching company details from API for:', companyId);
      const response = await companyAPI.getCompanyById(companyId);
      console.log('Company details response:', response.data);
      
      if (response.data.success) {
        const company = response.data.data;
        console.log('Company data:', company);
        setCompanyDetails(company);
      } else {
        toast.error(response.data.message || 'Failed to fetch company details');
      }
    } catch (error) {
      console.error('Company details error:', error);
      console.error('Error response:', error.response?.data);
      toast.error('Failed to fetch company details');
    } finally {
      setLoadingCompany(false);
    }
  };

  const handleViewJobDetails = (job) => {
    setSelectedJob(job);
  };

  const getDeadlineColor = (deadline) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const daysLeft = Math.ceil((deadlineDate - now) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 3) return 'text-danger';
    if (daysLeft < 7) return 'text-warning';
    return 'text-success';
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

  if (loading && jobs.length === 0) {
    return <LoadingSpinner text="Loading jobs..." />;
  }

  if (!loading && jobs.length === 0) {
    return (
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-body text-center">
                <i className="bi bi-briefcase display-1 mb-4 text-primary"></i>
                <h2 className="mb-3">No Jobs Available</h2>
                <p className="lead mb-4">
                  No jobs are currently available that match your profile criteria.
                  Please check back later or update your profile to increase eligibility.
                </p>
                <div className="mt-4">
                  <h5>Why you might not see jobs:</h5>
                  <div className="row text-start">
                    <div className="col-md-6">
                      <div className="p-3">
                        <i className="bi bi-person-check text-primary me-2"></i>
                        <strong>Profile Requirements</strong>
                        <p className="text-muted small">Complete your profile with CGPA, branch, and backlogs</p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3">
                        <i className="bi bi-graph-up text-primary me-2"></i>
                        <strong>Eligibility Criteria</strong>
                        <p className="text-muted small">Jobs may have specific CGPA or branch requirements</p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3">
                        <i className="bi bi-calendar-x text-primary me-2"></i>
                        <strong>Active Postings</strong>
                        <p className="text-muted small">Companies may not have posted jobs yet</p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3">
                        <i className="bi bi-clock-history text-primary me-2"></i>
                        <strong>Application Status</strong>
                        <p className="text-muted small">You may have already applied to available jobs</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Available Jobs</h2>
        <div className="text-muted">
          <i className="bi bi-briefcase me-2"></i>
          {pagination?.total || 0} jobs found
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <form onSubmit={handleSearch}>
            <div className="row g-3">
              <div className="col-md-4">
                <label htmlFor="search" className="form-label">Search Jobs</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    id="search"
                    name="search"
                    value={filters.search}
                    onChange={handleFilterChange}
                    placeholder="Search by title, company..."
                  />
                </div>
              </div>
              
              <div className="col-md-3">
                <label htmlFor="type" className="form-label">Job Type</label>
                <select
                  className="form-select"
                  id="type"
                  name="type"
                  value={filters.type}
                  onChange={handleFilterChange}
                >
                  <option value="">All Types</option>
                  <option value="Full Time">Full Time</option>
                  <option value="Internship">Internship</option>
                  <option value="Part Time">Part Time</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>
              
                            
              <div className="col-md-2 d-flex align-items-end">
                <button type="submit" className="btn btn-primary w-100">
                  <i className="bi bi-search me-2"></i>Search
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Jobs List */}
      {jobs.length > 0 ? (
        <div className="row">
          {jobs.map((job) => (
            <div key={job._id} className="col-lg-6 mb-4">
              <div className={`card h-100 job-card ${job.applied ? 'border-success position-relative' : ''}`} style={job.applied ? { backgroundColor: 'rgba(40, 167, 69, 0.05)' } : {}}>
                {job.applied && (
                  <div className="position-absolute top-0 end-0 m-2">
                    <span className="badge bg-success">
                      <i className="bi bi-check-circle-fill me-1"></i>Already Applied
                    </span>
                  </div>
                )}
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="card-title text-primary">{job.title}</h5>
                      <h6 className="card-subtitle mb-2 text-muted">
                        <i className="bi bi-building me-2"></i>{job.companyName}
                      </h6>
                    </div>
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
                        <i className="bi bi-briefcase me-1"></i>Type
                      </small>
                      <strong>{job.type}</strong>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">
                        <i className="bi bi-currency-dollar me-1"></i>Package
                      </small>
                      <strong className="text-success">{job.salary}</strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">
                        <i className="bi bi-calendar me-1"></i>Deadline
                      </small>
                      <strong className={getDeadlineColor(job.deadline)}>
                        {formatDeadline(job.deadline)}
                      </strong>
                    </div>
                  </div>

                  {/* Eligibility Criteria */}
                  <div className="border-top pt-3 mb-3">
                    <h6 className="text-muted mb-2">Eligibility Criteria</h6>
                    <div className="row">
                      <div className="col-6">
                        <small className="text-muted">Min CGPA</small>
                        <div className="fw-semibold">{job.eligibility.minCGPA}</div>
                      </div>
                      <div className="col-6">
                        <small className="text-muted">Branches</small>
                        <div className="fw-semibold">{job.eligibility.branches.join(', ')}</div>
                      </div>
                    </div>
                    {job.eligibility.skills && job.eligibility.skills.length > 0 && (
                      <div className="mt-2">
                        <small className="text-muted">Skills</small>
                        <div className="mt-1">
                          {job.eligibility.skills.map((skill, index) => (
                            <span key={index} className="badge bg-light text-dark me-1">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-muted small">
                      <i className="bi bi-people me-1"></i>
                      {job.applicationCount || 0} applicants
                    </div>
                    <div>
                      <button 
                        className="btn btn-outline-info btn-sm me-2"
                        onClick={() => handleViewCompanyDetails(job.companyId?._id || job.companyId)}
                      >
                        <i className="bi bi-building me-1"></i>Company Details
                      </button>
                      <button 
                        className="btn btn-outline-primary btn-sm me-2"
                        onClick={() => handleViewJobDetails(job)}
                      >
                        <i className="bi bi-eye me-1"></i>View Details
                      </button>
                      <button
                        className={`btn btn-sm ${job.applied ? 'btn-success' : 'btn-primary'}`}
                        onClick={() => handleApplyJob(job)}
                        disabled={job.applied || applyingJob === job._id}
                      >
                        {applyingJob === job._id ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Applying...
                          </>
                        ) : job.applied ? (
                          <>
                            <i className="bi bi-check-circle me-1"></i>Already Applied
                          </>
                        ) : (
                          <>
                            <i className="bi bi-send me-1"></i>Apply Now
                          </>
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
          <h4 className="mt-3 text-muted">No jobs found</h4>
          <p className="text-muted">Try adjusting your filters or check back later for new opportunities.</p>
          <button className="btn btn-primary" onClick={() => setFilters({ search: '', type: '', page: 1, limit: 10 })}>
            <i className="bi bi-arrow-clockwise me-2"></i>Reset Filters
          </button>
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

      {/* Job Application Form */}
      {showApplicationForm && applicationJob && (
        <>
          {console.log('Rendering JobApplicationForm with job:', applicationJob)}
          <JobApplicationForm
            job={applicationJob}
            onClose={handleApplicationFormClose}
            onSubmit={handleApplicationSubmit}
          />
        </>
      )}

      {/* Job Details Modal */}
      {selectedJob && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-briefcase me-2"></i>
                  Job Details
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setSelectedJob(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Job Information</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>Position:</strong></td>
                        <td>{selectedJob.title}</td>
                      </tr>
                      <tr>
                        <td><strong>Company:</strong></td>
                        <td>
                          {selectedJob.companyName}
                          <button
                            className="btn btn-outline-info btn-sm ms-2"
                            onClick={() => handleViewCompanyDetails(selectedJob.companyId?._id || selectedJob.companyId)}
                            title="View Company Details"
                          >
                            <i className="bi bi-building"></i>
                          </button>
                        </td>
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
                    </table>
                  </div>
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Eligibility Criteria</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>Min CGPA:</strong></td>
                        <td>{selectedJob.eligibility.minCGPA}</td>
                      </tr>
                      <tr>
                        <td><strong>Branches:</strong></td>
                        <td>{selectedJob.eligibility.branches.join(', ')}</td>
                      </tr>
                      {selectedJob.eligibility.skills && selectedJob.eligibility.skills.length > 0 && (
                        <tr>
                          <td><strong>Skills:</strong></td>
                          <td>
                            {selectedJob.eligibility.skills.map((skill, index) => (
                              <span key={index} className="badge bg-light text-dark me-1">
                                {skill}
                              </span>
                            ))}
                          </td>
                        </tr>
                      )}
                    </table>
                  </div>
                </div>
                
                <div className="mt-3">
                  <h6 className="text-primary mb-3">Job Description</h6>
                  <p>{selectedJob.description}</p>
                </div>

                <div className="mt-3">
                  <h6 className="text-primary mb-3">Application Status</h6>
                  {selectedJob.applied ? (
                    <div className="alert alert-success">
                      <i className="bi bi-check-circle me-2"></i>
                      You have already applied for this job
                    </div>
                  ) : (
                    <div className="alert alert-info">
                      <i className="bi bi-info-circle me-2"></i>
                      You can apply for this job before the deadline
                    </div>
                  )}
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
                {!selectedJob.applied && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setSelectedJob(null);
                      handleApplyJob(selectedJob);
                    }}
                  >
                    <i className="bi bi-send me-2"></i>Apply Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Company Details Modal */}
      {companyDetails && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-building me-2"></i>
                  Company Details
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setCompanyDetails(null)}
                ></button>
              </div>
              <div className="modal-body">
                {loadingCompany ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2">Loading company details...</p>
                  </div>
                ) : (
                  <div>
                    <div className="text-center mb-4">
                      <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '80px', height: '80px'}}>
                        <i className="bi bi-building display-4"></i>
                      </div>
                      <h4 className="text-primary">{companyDetails.companyName}</h4>
                      {companyDetails.verified && (
                        <span className="badge bg-success">
                          <i className="bi bi-check-circle me-1"></i>Verified
                        </span>
                      )}
                    </div>

                    <div className="row">
                      <div className="col-md-6">
                        <h6 className="text-primary mb-3">Company Information</h6>
                        <table className="table table-sm">
                          <tr>
                            <td><strong>Industry:</strong></td>
                            <td>{companyDetails.industry || 'Not specified'}</td>
                          </tr>
                          <tr>
                            <td><strong>Headquarters:</strong></td>
                            <td>{companyDetails.headquarters || 'Not specified'}</td>
                          </tr>
                          <tr>
                            <td><strong>Founded:</strong></td>
                            <td>{companyDetails.foundedYear || 'Not specified'}</td>
                          </tr>
                          <tr>
                            <td><strong>Employees:</strong></td>
                            <td>{companyDetails.employeeCount || 'Not specified'}</td>
                          </tr>
                        </table>
                      </div>
                      <div className="col-md-6">
                        <h6 className="text-primary mb-3">Contact & Links</h6>
                        <table className="table table-sm">
                          {companyDetails.website && (
                            <tr>
                              <td><strong>Website:</strong></td>
                              <td>
                                <a href={companyDetails.website} target="_blank" rel="noopener noreferrer" className="text-primary">
                                  {companyDetails.website}
                                  <i className="bi bi-box-arrow-up-right ms-1"></i>
                                </a>
                              </td>
                            </tr>
                          )}
                        </table>
                      </div>
                    </div>

                    {companyDetails.description && (
                      <div className="mt-3">
                        <h6 className="text-primary mb-3">About Company</h6>
                        <p>{companyDetails.description}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setCompanyDetails(null)}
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

export default StudentJobs;
