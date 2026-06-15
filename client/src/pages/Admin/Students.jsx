import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    branch: '',
    year: '',
    placed: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showApplicationsModal, setShowApplicationsModal] = useState(false);
  const [studentApplications, setStudentApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, [filters]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getStudents(filters);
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

  const getBranchOptions = () => [
    'Computer Science', 'Information Technology', 'Electronics', 'Mechanical',
    'Civil', 'Electrical', 'Chemical', 'Biotechnology'
  ];

  const getYearOptions = () => ['1st', '2nd', '3rd', '4th'];

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'warning',
      approved: 'success',
      rejected: 'danger'
    };
    return `bg-${colors[status] || 'secondary'}`;
  };

  const handleViewApplications = async (studentId) => {
    try {
      setLoadingApplications(true);
      const response = await adminAPI.getApplications({ studentId });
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
              <label htmlFor="placed" className="form-label">Placement Status</label>
              <select
                className="form-select"
                id="placed"
                name="placed"
                value={filters.placed}
                onChange={handleFilterChange}
              >
                <option value="">All Students</option>
                <option value="true">Placed</option>
                <option value="false">Not Placed</option>
              </select>
            </div>
            
            <div className="col-md-3 d-flex align-items-end">
              <button 
                className="btn btn-outline-secondary me-2"
                onClick={() => setFilters({ branch: '', year: '', placed: '', page: 1, limit: 10 })}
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
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => setSelectedStudent(student)}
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
                    <h6>Personal Information</h6>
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
                    </table>
                  </div>
                  <div className="col-md-6">
                    <h6>Academic Information</h6>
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
                        <td>{selectedStudent.cgpa}</td>
                      </tr>
                      <tr>
                        <td><strong>Backlogs:</strong></td>
                        <td>{selectedStudent.backlogs || 0}</td>
                      </tr>
                    </table>
                  </div>
                </div>
                
                <div className="mt-3">
                  <h6>Skills</h6>
                  <div>
                    {selectedStudent.skills?.map((skill, index) => (
                      <span key={index} className="badge bg-light text-dark me-2">
                        {skill}
                      </span>
                    )) || <span className="text-muted">No skills listed</span>}
                  </div>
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

export default AdminStudents;
