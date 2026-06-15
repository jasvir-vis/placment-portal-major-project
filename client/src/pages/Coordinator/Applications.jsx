import React, { useState, useEffect } from 'react';
import { coordinatorAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const CoordinatorApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    studentId: '',
    companyId: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(null);

  useEffect(() => {
    fetchApplications();
  }, [filters]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await coordinatorAPI.getApplications(filters);
      if (response.data.success) {
        setApplications(response.data.data.applications);
        setPagination(response.data.data.pagination);
      }
    } catch (err) {
      setError('Failed to load applications');
      console.error('Applications error:', err);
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

  const handleAddNote = async (applicationId) => {
    if (!noteText.trim()) {
      toast.error('Please enter a note');
      return;
    }

    try {
      setAddingNote(applicationId);
      const response = await coordinatorAPI.addApplicationNote(applicationId, { note: noteText });
      
      if (response.data.success) {
        toast.success('Note added successfully');
        setApplications(prev => prev.map(app => 
          app._id === applicationId ? 
            { ...app, notes: [...(app.notes || []), { text: noteText, createdAt: new Date(), addedBy: 'Coordinator' }] } : 
            app
        ));
        setNoteText('');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to add note';
      toast.error(message);
    } finally {
      setAddingNote(null);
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

  const handleViewDetails = (application) => {
    setSelectedApplication(application);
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
        <h2 className="mb-0">Application Monitoring</h2>
        <div className="text-muted">
          <i className="bi bi-file-earmark-text me-2"></i>
          {pagination?.total || 0} applications
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <label htmlFor="status" className="form-label">Application Status</label>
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
            
            <div className="col-md-3">
              <label htmlFor="studentId" className="form-label">Student</label>
              <input
                type="text"
                className="form-control"
                id="studentId"
                name="studentId"
                value={filters.studentId}
                onChange={handleFilterChange}
                placeholder="Enter student name or roll number"
              />
            </div>
            
            <div className="col-md-3">
              <label htmlFor="companyId" className="form-label">Company</label>
              <input
                type="text"
                className="form-control"
                id="companyId"
                name="companyId"
                value={filters.companyId}
                onChange={handleFilterChange}
                placeholder="Enter company name"
              />
            </div>
            
            <div className="col-md-3 d-flex align-items-end">
              <button 
                className="btn btn-outline-secondary me-2"
                onClick={() => setFilters({ status: '', studentId: '', companyId: '', page: 1, limit: 10 })}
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
                    <th>Company</th>
                    <th>CGPA</th>
                    <th>Status</th>
                    <th>Applied On</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((application) => (
                    <tr key={application._id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                            {application.studentId?.userId?.name?.charAt(0).toUpperCase() || 'S'}
                          </div>
                          <div>
                            <div className="fw-semibold">{application.studentId?.userId?.name || 'N/A'}</div>
                            <small className="text-muted">{application.studentId?.rollNumber || 'N/A'}</small>
                            <div className="text-muted small">{application.studentId?.branch}</div>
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
                        <div className="d-flex align-items-center">
                          <div className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center me-2" style={{width: '32px', height: '32px'}}>
                            {application.jobId?.companyName?.charAt(0) || 'C'}
                          </div>
                          <div>{application.jobId?.companyName || 'N/A'}</div>
                        </div>
                      </td>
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
                        {new Date(application.appliedAt).toLocaleDateString()}
                      </td>
                      <td>
                        {application.notes?.length > 0 ? (
                          <span className="badge bg-info">{application.notes.length}</span>
                        ) : (
                          <span className="text-muted">None</span>
                        )}
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => handleViewDetails(application)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-5">
              <i className="bi bi-file-earmark-text display-1 text-muted"></i>
              <h5 className="mt-3 text-muted">No applications found</h5>
              <p className="text-muted">Try adjusting your filters or check back later.</p>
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
                <h5 className="modal-title">Application Details</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => {
                    setSelectedApplication(null);
                    setNoteText('');
                  }}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Student Information</h6>
                    <table className="table table-sm">
                      <tbody>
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
                      </tbody>
                    </table>
                  </div>
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Job Information</h6>
                    <table className="table table-sm">
                      <tbody>
                        <tr>
                          <td><strong>Company:</strong></td>
                          <td>{selectedApplication.jobId?.companyName}</td>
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
                      </tbody>
                    </table>
                  </div>
                </div>
                
                <div className="mt-3">
                  <h6 className="text-primary mb-3">Skills</h6>
                  <div>
                    {selectedApplication.studentId?.skills?.length > 0 ? (
                      selectedApplication.studentId.skills.map((skill, index) => (
                        <span key={index} className="badge bg-light text-dark me-2 mb-2">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted">No skills listed</span>
                    )}
                  </div>
                </div>
                
                {/* Show application-specific data if available */}
                {selectedApplication.applicationData?.studentData && (
                  <div className="mt-3">
                    <h6 className="text-primary mb-3">Application Details</h6>
                    <div className="alert alert-info">
                      <small className="text-muted">Application submitted with comprehensive data</small>
                      {selectedApplication.applicationData.coverLetter && (
                        <div className="mt-2">
                          <strong>Cover Letter:</strong>
                          <p className="mb-0 mt-1">{selectedApplication.applicationData.coverLetter}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                <div className="mt-3">
                  <h6 className="text-primary mb-3">Application Timeline</h6>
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
                
                <div className="mt-3">
                  <h6 className="text-primary mb-3">Coordinator Notes</h6>
                  <div className="mb-3">
                    {selectedApplication.notes?.length > 0 ? (
                      selectedApplication.notes.map((note, index) => (
                        <div key={index} className="alert alert-info mb-2">
                          <div className="d-flex justify-content-between">
                            <strong>{note.addedBy || 'Unknown'}</strong>
                            <small>{new Date(note.createdAt).toLocaleString()}</small>
                          </div>
                          <div className="mt-1">{note.text}</div>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted">No notes added yet</p>
                    )}
                  </div>
                  
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Add a note about this application..."
                    />
                    <button 
                      className="btn btn-primary"
                      onClick={() => handleAddNote(selectedApplication._id)}
                      disabled={addingNote === selectedApplication._id}
                    >
                      {addingNote === selectedApplication._id ? (
                        <span className="spinner-border spinner-border-sm"></span>
                      ) : (
                        <i className="bi bi-plus-circle"></i>
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => {
                    setSelectedApplication(null);
                    setNoteText('');
                  }}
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
    </div>
  );
};

export default CoordinatorApplications;
