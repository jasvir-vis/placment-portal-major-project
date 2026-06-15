import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const AdminCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    industry: '',
    verified: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showJobsModal, setShowJobsModal] = useState(false);
  const [companyJobs, setCompanyJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, [filters]);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      
      // Clean up filters - remove empty values
      const cleanFilters = Object.keys(filters).reduce((acc, key) => {
        if (filters[key] !== '' && filters[key] !== null && filters[key] !== undefined) {
          acc[key] = filters[key];
        }
        return acc;
      }, {});
      
      console.log('Fetching companies with filters:', filters);
      console.log('Clean filters for API:', cleanFilters);
      
      const response = await adminAPI.getCompanies(cleanFilters);
      console.log('Companies response:', response.data);
      if (response.data.success) {
        setCompanies(response.data.data.companies);
        setPagination(response.data.data.pagination);
      }
    } catch (err) {
      setError('Failed to load companies');
      console.error('Companies error:', err);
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

  const getIndustryOptions = () => [
    'Information Technology', 'Software', 'Banking', 'Finance',
    'Consulting', 'Manufacturing', 'Healthcare', 'Education',
    'E-commerce', 'Telecommunications', 'Automotive', 'Other'
  ];

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'warning',
      approved: 'success',
      rejected: 'danger'
    };
    return `bg-${colors[status] || 'secondary'}`;
  };

  const getVerificationBadge = (verified) => {
    return verified ? 'bg-success' : 'bg-danger';
  };

  const handleVerifyCompany = async (companyId, currentVerified) => {
    try {
      console.log('Attempting to verify company:', companyId, 'to:', !currentVerified);
      const response = await adminAPI.verifyCompany(companyId, !currentVerified);
      console.log('Verification response:', response.data);
      
      if (response.data.success) {
        toast.success(`Company ${!currentVerified ? 'verified' : 'unverified'} successfully`);
        fetchCompanies(); // Refresh the companies list
      } else {
        toast.error(response.data.message || 'Failed to update verification status');
      }
    } catch (error) {
      console.error('Verify company error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update company verification status';
      toast.error(errorMessage);
    }
  };

  const handleViewJobs = async (companyId) => {
    try {
      setLoadingJobs(true);
      const response = await adminAPI.getJobs({ companyId });
      if (response.data.success) {
        setCompanyJobs(response.data.data.jobs || []);
        setShowJobsModal(true);
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load jobs';
      toast.error(message);
    } finally {
      setLoadingJobs(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading companies..." />;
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
        <h2 className="mb-0">Company Management</h2>
        <div className="text-muted">
          <i className="bi bi-building me-2"></i>
          {pagination?.total || 0} companies found
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label htmlFor="industry" className="form-label">Industry</label>
              <select
                className="form-select"
                id="industry"
                name="industry"
                value={filters.industry}
                onChange={handleFilterChange}
              >
                <option value="">All Industries</option>
                {getIndustryOptions().map(industry => (
                  <option key={industry} value={industry}>{industry}</option>
                ))}
              </select>
            </div>
            
            <div className="col-md-4">
              <label htmlFor="verified" className="form-label">Verification Status</label>
              <select
                className="form-select"
                id="verified"
                name="verified"
                value={filters.verified}
                onChange={handleFilterChange}
              >
                <option value="">All Companies</option>
                <option value="true">Verified</option>
                <option value="false">Not Verified</option>
              </select>
            </div>
            
            <div className="col-md-4 d-flex align-items-end">
              <button 
                className="btn btn-outline-secondary me-2"
                onClick={() => setFilters({ industry: '', verified: '', page: 1, limit: 10 })}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>Reset
              </button>
              <button className="btn btn-primary" onClick={fetchCompanies}>
                <i className="bi bi-search me-2"></i>Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Companies Table */}
      <div className="card">
        <div className="card-body">
          {companies.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Industry</th>
                    <th>Location</th>
                    <th>Employees</th>
                    <th>Status</th>
                    <th>Verified</th>
                    <th>Jobs Posted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.map((company) => (
                    <tr key={company._id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                            {company.companyName?.charAt(0).toUpperCase() || 'C'}
                          </div>
                          <div>
                            <div className="fw-semibold">{company.companyName}</div>
                            <small className="text-muted">{company.userId?.email || 'N/A'}</small>
                          </div>
                        </div>
                      </td>
                      <td>{company.industry}</td>
                      <td>{company.headquarters}</td>
                      <td>{company.employeeCount || 'N/A'}</td>
                      <td>
                        <span className={`badge ${getStatusBadge(company.userId?.status)}`}>
                          {company.userId?.status}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${getVerificationBadge(company.verified)}`}>
                          {company.verified ? 'Verified' : 'Not Verified'}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-info">
                          {company.jobCount || 0} jobs
                        </span>
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => setSelectedCompany(company)}
                            title="View Details"
                          >
                            <i className="bi bi-eye"></i>
                          </button>
                          <button
                            className="btn btn-outline-info"
                            title="View Jobs"
                            onClick={() => handleViewJobs(company._id)}
                          >
                            <i className="bi bi-briefcase"></i>
                          </button>
                          <button
                            className={`btn ${company.verified ? 'btn-outline-warning' : 'btn-outline-success'}`}
                            onClick={() => handleVerifyCompany(company._id, company.verified)}
                            title={company.verified ? 'Unverify Company' : 'Verify Company'}
                          >
                            <i className={`bi ${company.verified ? 'bi-x-circle' : 'bi-check-circle'}`}></i>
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
              <i className="bi bi-building display-1 text-muted"></i>
              <h5 className="mt-3 text-muted">No companies found</h5>
              <p className="text-muted">Try adjusting your filters or check back later.</p>
            </div>
          )}
        </div>
      </div>

      {/* Company Details Modal */}
      {selectedCompany && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Company Details</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setSelectedCompany(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6>Company Information</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>Company Name:</strong></td>
                        <td>{selectedCompany.companyName}</td>
                      </tr>
                      <tr>
                        <td><strong>Email:</strong></td>
                        <td>{selectedCompany.userId?.email}</td>
                      </tr>
                      <tr>
                        <td><strong>Industry:</strong></td>
                        <td>{selectedCompany.industry}</td>
                      </tr>
                      <tr>
                        <td><strong>Headquarters:</strong></td>
                        <td>{selectedCompany.headquarters}</td>
                      </tr>
                      <tr>
                        <td><strong>Founded:</strong></td>
                        <td>{selectedCompany.foundedYear || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td><strong>Employees:</strong></td>
                        <td>{selectedCompany.employeeCount || 'N/A'}</td>
                      </tr>
                    </table>
                  </div>
                  <div className="col-md-6">
                    <h6>Contact Information</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>HR Contact:</strong></td>
                        <td>{selectedCompany.hrContact?.name || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td><strong>HR Email:</strong></td>
                        <td>{selectedCompany.hrContact?.email || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td><strong>HR Phone:</strong></td>
                        <td>{selectedCompany.hrContact?.phone || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td><strong>Website:</strong></td>
                        <td>
                          {selectedCompany.website ? (
                            <a href={selectedCompany.website} target="_blank" rel="noopener noreferrer">
                              {selectedCompany.website}
                            </a>
                          ) : 'N/A'}
                        </td>
                      </tr>
                      <tr>
                        <td><strong>Status:</strong></td>
                        <td>
                          <span className={`badge ${getStatusBadge(selectedCompany.userId?.status)}`}>
                            {selectedCompany.userId?.status}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td><strong>Verification:</strong></td>
                        <td>
                          <span className={`badge ${getVerificationBadge(selectedCompany.verified)}`}>
                            {selectedCompany.verified ? 'Verified' : 'Not Verified'}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </div>
                </div>
                
                <div className="mt-3">
                  <h6>Description</h6>
                  <p>{selectedCompany.description || 'No description available'}</p>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className={`btn ${selectedCompany.verified ? 'btn-warning' : 'btn-success'}`}
                  onClick={() => {
                    handleVerifyCompany(selectedCompany._id, selectedCompany.verified);
                    setSelectedCompany(null);
                  }}
                >
                  <i className={`bi ${selectedCompany.verified ? 'bi-x-circle' : 'bi-check-circle'} me-2`}></i>
                  {selectedCompany.verified ? 'Unverify Company' : 'Verify Company'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setSelectedCompany(null)}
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
    {/* Jobs Modal */}
      {showJobsModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Company Jobs</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowJobsModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                {loadingJobs ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2">Loading jobs...</p>
                  </div>
                ) : companyJobs.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th>Job Title</th>
                          <th>Type</th>
                          <th>Location</th>
                          <th>Package</th>
                          <th>Drive Date</th>
                          <th>Status</th>
                          <th>Posted On</th>
                        </tr>
                      </thead>
                      <tbody>
                        {companyJobs.map((job) => (
                          <tr key={job._id}>
                            <td>
                              <div className="fw-semibold">{job.title || 'N/A'}</div>
                              <small className="text-muted">{job.description?.substring(0, 50)}...</small>
                            </td>
                            <td>
                              <span className="badge bg-secondary">{job.type || 'N/A'}</span>
                            </td>
                            <td>{job.location || 'N/A'}</td>
                            <td className="text-success fw-semibold">{job.salary || 'N/A'}</td>
                            <td>
                              {job.driveDate ? (
                                <div>
                                  <small>{new Date(job.driveDate).toLocaleDateString()}</small>
                                  <br />
                                  <small className="text-muted">{new Date(job.driveDate).toLocaleTimeString()}</small>
                                </div>
                              ) : (
                                <span className="text-muted">Not specified</span>
                              )}
                            </td>
                            <td>
                              <span className={`badge ${job.active ? 'bg-success' : 'bg-danger'}`}>
                                {job.active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td>
                              <small>{new Date(job.createdAt).toLocaleDateString()}</small>
                              <br />
                              <small className="text-muted">{new Date(job.createdAt).toLocaleTimeString()}</small>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <i className="bi bi-briefcase display-1 text-muted"></i>
                    <h5 className="mt-3 text-muted">No Jobs Found</h5>
                    <p className="text-muted">This company hasn't posted any jobs yet.</p>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowJobsModal(false)}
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

export default AdminCompanies;
