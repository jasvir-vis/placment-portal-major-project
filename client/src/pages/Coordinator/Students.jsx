import React, { useState, useEffect } from 'react';
import { coordinatorAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const CoordinatorStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    branch: '',
    year: '',
    status: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [approving, setApproving] = useState(null);
  const [showApplicationsModal, setShowApplicationsModal] = useState(false);
  const [studentApplications, setStudentApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, [filters]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await coordinatorAPI.getStudents(filters);
      if (response.data.success) {
        setStudents(response.data.data.students);
        setPagination(response.data.data.pagination);
      }
    } catch (err) {
      setError('Failed to load students');
      console.error('Students error:', err);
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

  const handleApproveStudent = async (studentId, approved) => {
    try {
      setApproving(studentId);
      const response = await coordinatorAPI.approveStudent(studentId, { approved });
      
      if (response.data.success) {
        toast.success(`Student ${approved ? 'approved' : 'rejected'} successfully`);
        setStudents(prev => prev.map(student => 
          student._id === studentId ? 
            { ...student, userId: { ...student.userId, status: approved ? 'approved' : 'rejected' } } : 
            student
        ));
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update student status';
      toast.error(message);
    } finally {
      setApproving(null);
    }
  };

  const handleViewDetails = async (studentId) => {
    try {
      const response = await coordinatorAPI.getStudentDetails(studentId);
      if (response.data.success) {
        // Backend returns { student, applications }, so we need to merge them
        const { student, applications } = response.data.data;
        setSelectedStudent({
          ...student,
          applications
        });
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load student details';
      toast.error(message);
    }
  };

  const handleViewApplications = async (studentId) => {
    try {
      setLoadingApplications(true);
      const response = await coordinatorAPI.getApplications({ studentId });
      if (response.data.success) {
        setStudentApplications(response.data.data.applications || []);
        setShowApplicationsModal(true);
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load applications';
      toast.error(message);
    } finally {
      setLoadingApplications(false);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'warning',
      approved: 'success',
      rejected: 'danger'
    };
    return `bg-${colors[status] || 'secondary'}`;
  };

  const getBranchOptions = () => [
    'Computer Science', 'Information Technology', 'Electronics', 'Mechanical',
    'Civil', 'Electrical', 'Chemical', 'Biotechnology'
  ];

  const getYearOptions = () => ['1st', '2nd', '3rd', '4th'];

  const getCGPABadge = (cgpa) => {
    if (cgpa >= 8.0) return 'bg-success';
    if (cgpa >= 7.0) return 'bg-info';
    if (cgpa >= 6.0) return 'bg-warning';
    return 'bg-danger';
  };

  if (loading) {
    return <LoadingSpinner text="Loading students..." />;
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
        <h2 className="mb-0">Student Management</h2>
        <div className="text-muted">
          <i className="bi bi-mortarboard me-2"></i>
          {pagination?.total || 0} students found
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <label htmlFor="branch" className="form-label">Branch</label>
              <select
                className="form-select"
                id="branch"
                name="branch"
                value={filters.branch}
                onChange={handleFilterChange}
              >
                <option value="">All Branches</option>
                {getBranchOptions().map(branch => (
                  <option key={branch} value={branch}>{branch}</option>
                ))}
              </select>
            </div>
            
            <div className="col-md-3">
              <label htmlFor="year" className="form-label">Year</label>
              <select
                className="form-select"
                id="year"
                name="year"
                value={filters.year}
                onChange={handleFilterChange}
              >
                <option value="">All Years</option>
                {getYearOptions().map(year => (
                  <option key={year} value={year}>{year} Year</option>
                ))}
              </select>
            </div>
            
            <div className="col-md-3">
              <label htmlFor="status" className="form-label">Status</label>
              <select
                className="form-select"
                id="status"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            
            <div className="col-md-3 d-flex align-items-end">
              <button 
                className="btn btn-outline-secondary me-2"
                onClick={() => setFilters({ branch: '', year: '', status: '', page: 1, limit: 10 })}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>Reset
              </button>
              <button className="btn btn-primary" onClick={fetchStudents}>
                <i className="bi bi-search me-2"></i>Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pending Approvals Alert */}
      {students.filter(s => s.userId?.status === 'pending').length > 0 && (
        <div className="alert alert-warning alert-dismissible fade show mb-4" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          <strong>Attention!</strong> You have {students.filter(s => s.userId?.status === 'pending').length} pending student approvals.
          <button className="btn btn-sm btn-warning ms-2">Review Now</button>
          <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
        </div>
      )}

      {/* Students Table */}
      <div className="card">
        <div className="card-body">
          {students.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Roll Number</th>
                    <th>Branch</th>
                    <th>Year</th>
                    <th>CGPA</th>
                    <th>Status</th>
                    <th>Placement</th>
                    <th>Applications</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                            {student.userId?.name?.charAt(0).toUpperCase() || 'S'}
                          </div>
                          <div>
                            <div className="fw-semibold">{student.userId?.name || 'N/A'}</div>
                            <small className="text-muted">{student.userId?.email || 'N/A'}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-secondary">{student.rollNumber}</span>
                      </td>
                      <td>{student.branch}</td>
                      <td>{student.year}</td>
                      <td>
                        <span className={`badge ${getCGPABadge(student.cgpa)}`}>
                          {student.cgpa}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadge(student.userId?.status)}`}>
                          {student.userId?.status}
                        </span>
                      </td>
                      <td>
                        {student.placed ? (
                          <span className="badge bg-success">
                            <i className="bi bi-trophy me-1"></i>Placed
                          </span>
                        ) : (
                          <span className="badge bg-warning">
                            <i className="bi bi-hourglass me-1"></i>Not Placed
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="badge bg-info">
                          {student.applicationCount || 0}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => handleViewDetails(student._id)}
                            title="View Details"
                          >
                            <i className="bi bi-eye"></i>
                          </button>
                          <button
                            className="btn btn-outline-info"
                            title="View Applications"
                            onClick={() => handleViewApplications(student._id)}
                          >
                            <i className="bi bi-file-earmark-text"></i>
                          </button>
                          {student.userId?.status === 'pending' && (
                            <>
                              <button
                                className="btn btn-success"
                                onClick={() => handleApproveStudent(student._id, true)}
                                disabled={approving === student._id}
                                title="Approve"
                              >
                                {approving === student._id ? (
                                  <span className="spinner-border spinner-border-sm"></span>
                                ) : (
                                  <i className="bi bi-check-circle"></i>
                                )}
                              </button>
                              <button
                                className="btn btn-danger"
                                onClick={() => handleApproveStudent(student._id, false)}
                                disabled={approving === student._id}
                                title="Reject"
                              >
                                <i className="bi bi-x-circle"></i>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-5">
              <i className="bi bi-mortarboard display-1 text-muted"></i>
              <h5 className="mt-3 text-muted">No students found</h5>
              <p className="text-muted">Try adjusting your filters or check back later.</p>
            </div>
          )}
        </div>
      </div>

      {/* Student Details Modal */}
      {selectedStudent && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Student Details</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setSelectedStudent(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Personal Information</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>Name:</strong></td>
                        <td>{selectedStudent.userId?.name}</td>
                      </tr>
                      <tr>
                        <td><strong>Email:</strong></td>
                        <td>{selectedStudent.userId?.email}</td>
                      </tr>
                      <tr>
                        <td><strong>Roll Number:</strong></td>
                        <td>{selectedStudent.rollNumber}</td>
                      </tr>
                      <tr>
                        <td><strong>Phone:</strong></td>
                        <td>{selectedStudent.phone || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td><strong>Address:</strong></td>
                        <td>{selectedStudent.address || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td><strong>Status:</strong></td>
                        <td>
                          <span className={`badge ${getStatusBadge(selectedStudent.userId?.status)}`}>
                            {selectedStudent.userId?.status}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </div>
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Academic Information</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>Branch:</strong></td>
                        <td>{selectedStudent.branch}</td>
                      </tr>
                      <tr>
                        <td><strong>Year:</strong></td>
                        <td>{selectedStudent.year}</td>
                      </tr>
                      <tr>
                        <td><strong>CGPA:</strong></td>
                        <td>
                          <span className={`badge ${getCGPABadge(selectedStudent.cgpa)}`}>
                            {selectedStudent.cgpa}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td><strong>Backlogs:</strong></td>
                        <td>{selectedStudent.backlogs || 0}</td>
                      </tr>
                      <tr>
                        <td><strong>Placement Status:</strong></td>
                        <td>
                          {selectedStudent.placed ? (
                            <span className="badge bg-success">
                              <i className="bi bi-trophy me-1"></i>Placed
                            </span>
                          ) : (
                            <span className="badge bg-warning">
                              <i className="bi bi-hourglass me-1"></i>Not Placed
                            </span>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td><strong>Applications:</strong></td>
                        <td>{selectedStudent.applicationCount || 0}</td>
                      </tr>
                    </table>
                  </div>
                </div>
                
                <div className="mt-3">
                  <h6 className="text-primary mb-3">Skills</h6>
                  <div>
                    {selectedStudent.skills?.length > 0 ? (
                      selectedStudent.skills.map((skill, index) => (
                        <span key={index} className="badge bg-light text-dark me-2">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted">No skills listed</span>
                    )}
                  </div>
                </div>
                
                {/* Application History */}
                <div className="mt-3">
                  <h6 className="text-primary mb-3">Application History</h6>
                  {selectedStudent.applications?.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-sm">
                        <thead>
                          <tr>
                            <th>Company</th>
                            <th>Job</th>
                            <th>Status</th>
                            <th>Applied On</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedStudent.applications.map((app, index) => (
                            <tr key={index}>
                              <td>{app.jobId?.companyName}</td>
                              <td>{app.jobId?.title}</td>
                              <td>
                                <span className={`badge ${getStatusBadge(app.status)}`}>
                                  {app.status}
                                </span>
                              </td>
                              <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-muted">No applications yet</p>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setSelectedStudent(null)}
                >
                  Close
                </button>
                {selectedStudent.userId?.status === 'pending' && (
                  <div className="btn-group ms-2">
                    <button 
                      className="btn btn-success"
                      onClick={() => {
                        handleApproveStudent(selectedStudent._id, true);
                        setSelectedStudent(null);
                      }}
                      disabled={approving === selectedStudent._id}
                    >
                      <i className="bi bi-check-circle me-1"></i>Approve
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => {
                        handleApproveStudent(selectedStudent._id, false);
                        setSelectedStudent(null);
                      }}
                      disabled={approving === selectedStudent._id}
                    >
                      <i className="bi bi-x-circle me-1"></i>Reject
                    </button>
                  </div>
                )}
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
                <h5 className="modal-title">Student Applications</h5>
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
                ) : studentApplications.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th>Job Title</th>
                          <th>Company</th>
                          <th>Type</th>
                          <th>Location</th>
                          <th>Package</th>
                          <th>Status</th>
                          <th>Applied On</th>
                        </tr>
                      </thead>
                      <tbody>
                        {studentApplications.map((application) => (
                          <tr key={application._id}>
                            <td>
                              <div className="fw-semibold">{application.jobId?.title || 'N/A'}</div>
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
                              <span className="badge bg-secondary">{application.jobId?.type || 'N/A'}</span>
                            </td>
                            <td>{application.jobId?.location || 'N/A'}</td>
                            <td className="text-success fw-semibold">{application.jobId?.salary || 'N/A'}</td>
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
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <i className="bi bi-file-earmark-text display-1 text-muted"></i>
                    <h5 className="mt-3 text-muted">No Applications Found</h5>
                    <p className="text-muted">This student hasn't applied to any jobs yet.</p>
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

export default CoordinatorStudents;
