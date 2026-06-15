import React, { useState, useEffect } from 'react';
import { studentAPI, companyAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getBranchOptions } from '../../utils/branchOptions';
import { toast } from 'react-toastify';

const StudentApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [companyDetails, setCompanyDetails] = useState(null);
  const [loadingCompany, setLoadingCompany] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, [filters]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      console.log('Fetching student applications...');
      const response = await studentAPI.getApplications(filters);
      console.log('Student applications API response:', response.data);
      
      if (response.data.success) {
        console.log('Student applications data:', response.data.data);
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
      applied: 'primary',
      shortlisted: 'warning',
      selected: 'success',
      rejected: 'danger'
    };
    return `bg-${colors[status] || 'secondary'}`;
  };

  const getStatusIcon = (status) => {
    const icons = {
      applied: 'bi-send',
      shortlisted: 'bi-star',
      selected: 'bi-trophy',
      rejected: 'bi-x-circle'
    };
    return icons[status] || 'bi-question-circle';
  };

  const getDeadlineColor = (deadline) => {
    if (!deadline) return 'text-muted';
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const daysLeft = Math.ceil((deadlineDate - now) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 3) return 'text-danger';
    if (daysLeft < 7) return 'text-warning';
    return 'text-success';
  };

  const handleViewCompanyDetails = async (companyId) => {
    try {
      console.log('Viewing company details for:', companyId);
      setLoadingCompany(true);
      
      // First, try to find the company in the already loaded applications
      const applicationWithCompany = applications.find(app => app.companyId && app.companyId._id === companyId);
      
      if (applicationWithCompany && applicationWithCompany.companyId) {
        console.log('Using populated company data from application:', applicationWithCompany.companyId);
        setCompanyDetails(applicationWithCompany.companyId);
        setLoadingCompany(false);
        return;
      }
      
      // If not found in applications, fetch from API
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

  if (loading) {
    return <LoadingSpinner text="Loading applications..." />;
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
        <h2 className="mb-0">My Applications</h2>
        <div className="text-muted">
          <i className="bi bi-file-earmark-text me-2"></i>
          {pagination?.total || 0} applications
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label htmlFor="status" className="form-label">Filter by Status</label>
              <select
                className="form-select"
                id="status"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <option value="">All Applications</option>
                <option value="applied">Applied</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="selected">Selected</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            
            <div className="col-md-4 d-flex align-items-end">
              <button 
                className="btn btn-outline-secondary me-2"
                onClick={() => setFilters({ status: '', page: 1, limit: 10 })}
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

      {/* Applications Grid */}
      {applications.length > 0 ? (
        <div className="row">
          {applications.map((application) => (
            <div key={application._id} className="col-lg-6 mb-4">
              <div className={`card h-100 application-card ${application.status === 'selected' ? 'border-success' : ''}`}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="card-title text-primary mb-1">{application.jobId?.title}</h5>
                      <h6 className="card-subtitle mb-2 text-muted">
                        <i className="bi bi-building me-2"></i>{application.jobId?.companyName}
                      </h6>
                    </div>
                    <div className="text-end">
                      <span className={`badge ${getStatusBadge(application.status)}`}>
                        <i className={`bi ${getStatusIcon(application.status)} me-1`}></i>
                        {application.status}
                      </span>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">Package</small>
                      <strong className="text-success">{application.jobId?.salary}</strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Location</small>
                      <strong>{application.jobId?.location}</strong>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">Applied On</small>
                      <strong>{new Date(application.appliedAt).toLocaleDateString()}</strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Deadline</small>
                      <strong className={getDeadlineColor(application.jobId?.deadline)}>
                        {application.jobId?.deadline ? 
                          new Date(application.jobId.deadline).toLocaleDateString() : 
                          'Not specified'
                        }
                      </strong>
                    </div>
                  </div>

                  {/* Application Timeline */}
                  <div className="border-top pt-3 mb-3">
                    <h6 className="text-muted mb-2">Application Timeline</h6>
                    <div className="timeline">
                      <div className="d-flex align-items-center mb-2">
                        <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2" style={{width: '24px', height: '24px'}}>
                          <i className="bi bi-send"></i>
                        </div>
                        <div className="small">
                          <strong>Applied:</strong> {new Date(application.appliedAt).toLocaleString()}
                        </div>
                      </div>
                      
                      {application.rounds?.map((round, index) => (
                        <div key={index} className="d-flex align-items-center mb-2">
                          <div className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center me-2" style={{width: '24px', height: '24px'}}>
                            {index + 1}
                          </div>
                          <div className="small">
                            <strong>{round.name}:</strong> {round.status}
                            {round.date && ` - ${new Date(round.date).toLocaleDateString()}`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-muted small">
                      <i className="bi bi-briefcase me-1"></i>
                      {application.jobId?.type}
                    </div>
                    <div>
                      <button 
                        className="btn btn-outline-primary btn-sm me-2"
                        onClick={() => {
                          console.log('View Details clicked for application:', application);
                          console.log('Application jobId:', application.jobId);
                          console.log('Application companyId:', application.companyId);
                          setSelectedApplication(application);
                        }}
                      >
                        <i className="bi bi-eye me-1"></i>View Details
                      </button>
                      {application.status === 'selected' && (
                        <button className="btn btn-success btn-sm">
                          <i className="bi bi-download me-1"></i>Offer Letter
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5">
          <i className="bi bi-file-earmark-text display-1 text-muted"></i>
          <h4 className="mt-3 text-muted">No applications yet</h4>
          <p className="text-muted">Start applying for jobs to see your applications here.</p>
          <button className="btn btn-primary">
            <i className="bi bi-briefcase me-2"></i>Browse Available Jobs
          </button>
        </div>
      )}

      {/* Application Details Modal */}
      {selectedApplication && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Application Details</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => {
                    console.log('Closing modal, clearing selectedApplication');
                    setSelectedApplication(null);
                  }}
                ></button>
              </div>
              <div className="modal-body">
                                
                {selectedApplication.jobId ? (
                  <div className="row">
                    <div className="col-md-6">
                      <h6 className="text-primary mb-3">Job Information</h6>
                      <table className="table table-sm">
                        <tr>
                          <td><strong>Position:</strong></td>
                          <td>{selectedApplication.jobId?.title || 'Not specified'}</td>
                        </tr>
                        <tr>
                          <td><strong>Company:</strong></td>
                          <td>
                            {selectedApplication.jobId?.companyName}
                            {selectedApplication.companyId && (
                              <button
                                className="btn btn-outline-info btn-sm ms-2"
                                onClick={() => handleViewCompanyDetails(selectedApplication.companyId?._id || selectedApplication.companyId)}
                                title="View Company Details"
                              >
                                <i className="bi bi-info-circle"></i>
                              </button>
                            )}
                          </td>
                        </tr>
                        <tr>
                          <td><strong>Type:</strong></td>
                          <td>{selectedApplication.jobId?.type || 'Not specified'}</td>
                        </tr>
                        <tr>
                          <td><strong>Location:</strong></td>
                          <td>{selectedApplication.jobId?.location || 'Not specified'}</td>
                        </tr>
                        <tr>
                          <td><strong>Package:</strong></td>
                          <td className="text-success">{selectedApplication.jobId?.salary || 'Not specified'}</td>
                        </tr>
                        <tr>
                          <td><strong>Status:</strong></td>
                          <td>
                            <span className={`badge ${getStatusBadge(selectedApplication.status)}`}>
                              {selectedApplication.status}
                            </span>
                          </td>
                        </tr>
                      </table>
                    </div>
                    <div className="col-md-6">
                      <h6 className="text-primary mb-3">Application Details</h6>
                      <table className="table table-sm">
                        <tr>
                          <td><strong>Applied On:</strong></td>
                          <td>{selectedApplication.appliedAt ? new Date(selectedApplication.appliedAt).toLocaleString() : 'Not specified'}</td>
                        </tr>
                        <tr>
                          <td><strong>Deadline:</strong></td>
                          <td>
                            {selectedApplication.jobId?.deadline ? 
                              new Date(selectedApplication.jobId.deadline).toLocaleDateString() : 
                              'Not specified'
                            }
                          </td>
                        </tr>
                                                <tr>
                          <td><strong>Current Status:</strong></td>
                          <td>
                            <span className={`badge ${getStatusBadge(selectedApplication.status)}`}>
                              {selectedApplication.status}
                            </span>
                          </td>
                        </tr>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="alert alert-warning">
                    <h5>Job Information Not Available</h5>
                    <p>The job details for this application could not be loaded. This might be because the job has been removed or there's an issue with the data.</p>
                    <div className="mt-3">
                      <strong>Available Information:</strong>
                      <ul>
                        <li>Application ID: {selectedApplication._id}</li>
                        <li>Status: {selectedApplication.status}</li>
                        <li>Applied On: {selectedApplication.appliedAt ? new Date(selectedApplication.appliedAt).toLocaleString() : 'Not specified'}</li>
                      </ul>
                    </div>
                  </div>
                )}
                
                <div className="mt-3">
                  <h6 className="text-primary mb-3">Application Progress</h6>
                  <div className="progress" style={{height: '25px'}}>
                    <div 
                      className={`progress-bar ${
                        selectedApplication.status === 'selected' ? 'bg-success' :
                        selectedApplication.status === 'rejected' ? 'bg-danger' :
                        selectedApplication.status === 'shortlisted' ? 'bg-warning' :
                        'bg-primary'
                      }`}
                      style={{
                        width: selectedApplication.status === 'selected' ? '100%' :
                               selectedApplication.status === 'rejected' ? '100%' :
                               selectedApplication.status === 'shortlisted' ? '75%' :
                               '25%'
                      }}
                    >
                      {selectedApplication.status === 'selected' ? 'Selected!' :
                       selectedApplication.status === 'rejected' ? 'Rejected' :
                       selectedApplication.status === 'shortlisted' ? 'Shortlisted' :
                       'Applied'}
                    </div>
                  </div>
                </div>
                
                              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary me-2"
                  onClick={() => setSelectedApplication(null)}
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

export default StudentApplications;
