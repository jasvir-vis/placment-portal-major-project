import React, { useState, useEffect } from 'react';
import { coordinatorAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const CoordinatorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await coordinatorAPI.getDashboard();
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <i className="bi bi-exclamation-triangle me-2"></i>
        {error}
      </div>
    );
  }

  const { studentStats, applicationStats, recentApplications, jobStats, totalApplications } = data;

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Coordinator Dashboard</h2>
        <div>
          <button className="btn btn-primary me-2">
            <i className="bi bi-download me-2"></i>Generate Report
          </button>
          <button className="btn btn-success">
            <i className="bi bi-plus-circle me-2"></i>Add Student
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-xl-3 col-md-6 mb-3">
          <div className="card stat-card">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="text-white-50">Total Students</h6>
                  <div className="stat-number">{studentStats.totalStudents}</div>
                  <small className="text-white-50">
                    {studentStats.pendingStudents} pending approval
                  </small>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-mortarboard display-4 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-3">
          <div className="card stat-card">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="text-white-50">Placed Students</h6>
                  <div className="stat-number">{studentStats.placedStudents}</div>
                  <small className="text-white-50">
                    {studentStats.totalStudents > 0 && 
                      `${Math.round((studentStats.placedStudents / studentStats.totalStudents) * 100)}% placement rate`
                    }
                  </small>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-trophy display-4 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-3">
          <div className="card stat-card">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="text-white-50">Active Jobs</h6>
                  <div className="stat-number">{jobStats.activeJobs}</div>
                  <small className="text-white-50">
                    {jobStats.closedJobs} closed
                  </small>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-briefcase display-4 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-3">
          <div className="card stat-card">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="text-white-50">Applications</h6>
                  <div className="stat-number">{totalApplications}</div>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-file-earmark-text display-4 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Recent Applications */}
        <div className="col-lg-8 mb-4">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Recent Applications</h5>
              <button className="btn btn-sm btn-outline-primary">View All</button>
            </div>
            <div className="card-body">
              {recentApplications.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Company</th>
                        <th>Job</th>
                        <th>Status</th>
                        <th>Applied On</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentApplications.map((app, index) => (
                        <tr key={index}>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2" style={{width: '32px', height: '32px'}}>
                                {app.studentId?.userId?.name?.charAt(0) || 'S'}
                              </div>
                              <div>
                                <div className="fw-semibold">{app.studentId?.userId?.name || 'N/A'}</div>
                                <small className="text-muted">{app.studentId?.rollNumber || 'N/A'}</small>
                              </div>
                            </div>
                          </td>
                          <td>{app.jobId?.companyName || 'N/A'}</td>
                          <td>{app.jobId?.title || 'N/A'}</td>
                          <td>
                            <span className={`badge badge-status ${
                              app.status === 'Selected' ? 'bg-success' :
                              app.status === 'Rejected' ? 'bg-danger' :
                              app.status === 'Shortlisted' ? 'bg-warning' :
                              'bg-primary'
                            }`}>
                              {app.status}
                            </span>
                          </td>
                          <td>
                            <small>{new Date(app.appliedAt).toLocaleDateString()}</small>
                          </td>
                          <td>
                            <div className="btn-group btn-group-sm">
                              <button className="btn btn-outline-primary" title="View Details">
                                <i className="bi bi-eye"></i>
                              </button>
                              <button className="btn btn-outline-info" title="Add Note">
                                <i className="bi bi-chat-dots"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center text-muted py-4">
                  <i className="bi bi-inbox display-4"></i>
                  <p>No recent applications found</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Application Statistics */}
        <div className="col-lg-4">
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">Application Statistics</h5>
            </div>
            <div className="card-body">
              {applicationStats.length > 0 ? (
                applicationStats.map((stat, index) => (
                  <div key={index} className="d-flex justify-content-between align-items-center mb-3">
                    <span className="text-capitalize">{stat._id}</span>
                    <div>
                      <span className={`badge me-2 ${
                        stat._id === 'Selected' ? 'bg-success' :
                        stat._id === 'Rejected' ? 'bg-danger' :
                        stat._id === 'Shortlisted' ? 'bg-warning' :
                        'bg-primary'
                      }`}>{stat.count}</span>
                      <div className="progress" style={{width: '100px', height: '6px'}}>
                        <div 
                          className={`progress-bar ${
                            stat._id === 'Selected' ? 'bg-success' :
                            stat._id === 'Rejected' ? 'bg-danger' :
                            stat._id === 'Shortlisted' ? 'bg-warning' :
                            'bg-primary'
                          }`} 
                          style={{width: `${(stat.count / totalApplications) * 100}%`}}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted">No application statistics available</p>
              )}
            </div>
          </div>

          {/* Pending Approvals Alert */}
          {studentStats.pendingStudents > 0 && (
            <div className="card border-warning">
              <div className="card-header bg-warning text-dark">
                <h5 className="mb-0">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  Pending Approvals
                </h5>
              </div>
              <div className="card-body">
                <p className="mb-3">
                  You have <strong>{studentStats.pendingStudents}</strong> student profiles pending approval.
                </p>
                <button className="btn btn-warning w-100">
                  <i className="bi bi-person-check me-2"></i>
                  Review Pending Profiles
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Quick Actions</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-3 mb-2">
                  <button className="btn btn-primary w-100">
                    <i className="bi bi-mortarboard me-2"></i>Manage Students
                  </button>
                </div>
                <div className="col-md-3 mb-2">
                  <button className="btn btn-success w-100">
                    <i className="bi bi-person-check me-2"></i>Approve Profiles
                  </button>
                </div>
                <div className="col-md-3 mb-2">
                  <button className="btn btn-info w-100">
                    <i className="bi bi-file-earmark-text me-2"></i>View Applications
                  </button>
                </div>
                <div className="col-md-3 mb-2">
                  <button className="btn btn-warning w-100">
                    <i className="bi bi-graph-up me-2"></i>Statistics
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoordinatorDashboard;
