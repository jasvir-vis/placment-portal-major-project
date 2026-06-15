import React, { useState, useEffect } from 'react';
import { studentAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      console.log('Fetching student dashboard data...');
      const response = await studentAPI.getDashboard();
      console.log('Student dashboard API response:', response.data);
      
      if (response.data.success) {
        console.log('Student dashboard data:', response.data.data);
        setData(response.data.data);
      } else {
        console.error('Dashboard fetch failed:', response.data.message);
        setError(response.data.message || 'Failed to load dashboard data');
      }
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
      console.error('Error response:', err.response?.data);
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

  const { student, applicationStats, recentApplications, eligibleJobs, selectedJobs } = data || {};
  const safeApplicationStats = applicationStats || {};
  const safeRecentApplications = Array.isArray(recentApplications) ? recentApplications : [];
  const safeEligibleJobs = Array.isArray(eligibleJobs) ? eligibleJobs : [];
  const safeSelectedJobs = Array.isArray(selectedJobs) ? selectedJobs : [];

  // Show profile creation screen if student doesn't have a profile
  if (!student) {
    return (
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-body text-center">
                <i className="bi bi-person-plus display-1 mb-4 text-primary"></i>
                <h2 className="mb-3">Create Your Profile</h2>
                <p className="lead mb-4">
                  Please complete your profile to access the dashboard features.
                </p>
                <button className="btn btn-primary" onClick={() => navigate('/student/profile')}>
                  <i className="bi bi-pencil me-2"></i>Create Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show approval pending screen if student is not approved
  if (student?.userId?.status === 'pending') {
    return (
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="approval-pending">
              <i className="bi bi-hourglass-split display-1 mb-4"></i>
              <h2 className="mb-3">Approval Pending</h2>
              <p className="lead mb-4">
                Your account is currently under review by the administration. 
                You will be notified once your account is approved.
              </p>
              <div className="row">
                <div className="col-md-6">
                  <div className="bg-white bg-opacity-10 rounded p-3 mb-3">
                    <h6><i className="bi bi-person me-2"></i>Profile Status</h6>
                    <p className="mb-0">Your profile is being reviewed</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="bg-white bg-opacity-10 rounded p-3 mb-3">
                    <h6><i className="bi bi-clock me-2"></i>Expected Time</h6>
                    <p className="mb-0">Usually takes 1-2 business days</p>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <button className="btn btn-light me-2">
                  <i className="bi bi-envelope me-2"></i>Contact Admin
                </button>
                <button className="btn btn-outline-light">
                  <i className="bi bi-question-circle me-2"></i>Help
                </button>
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
        <h2 className="mb-0">Student Dashboard</h2>
      </div>

      {/* Welcome Card */}
      <div className="card mb-4 border-primary">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h4 className="text-primary mb-2">Welcome back, {student?.userId?.name}! 👋</h4>
              <p className="mb-2">
                <strong>Roll Number:</strong> {student?.rollNumber} | 
                <strong> Branch:</strong> {student?.branch} | 
                <strong> Year:</strong> {student?.year}
              </p>
              <p className="mb-0">
                <strong>CGPA:</strong> <span className="badge bg-success">{student?.cgpa}</span> | 
                <strong> Status:</strong> {student?.placed ? 
                  <span className="badge bg-success ms-1">Placed</span> : 
                  <span className="badge bg-warning ms-1">Not Placed</span>
                }
              </p>
            </div>
            <div className="col-md-4 text-center">
              <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto" style={{width: '80px', height: '80px'}}>
                <i className="bi bi-person display-4"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-xl-3 col-md-6 mb-3">
          <div className="card stat-card">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="text-white-50">Eligible Jobs</h6>
                  <div className="stat-number">{eligibleJobs}</div>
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
                  <div className="stat-number">
                    {applicationStats.reduce((sum, stat) => sum + stat.count, 0)}
                  </div>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-file-earmark-text display-4 opacity-50"></i>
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
                  <h6 className="text-white-50">Shortlisted</h6>
                  <div className="stat-number">
                    {applicationStats.find(stat => stat._id === 'Shortlisted')?.count || 0}
                  </div>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-star display-4 opacity-50"></i>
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
                  <h6 className="text-white-50">Selected</h6>
                  <div className="stat-number">{selectedJobs.length}</div>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-trophy display-4 opacity-50"></i>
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
                        <th>Company</th>
                        <th>Job Title</th>
                        <th>Package</th>
                        <th>Status</th>
                        <th>Applied On</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentApplications.map((app, index) => (
                        <tr key={index}>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2" style={{width: '32px', height: '32px'}}>
                                {app.jobId?.companyName?.charAt(0) || 'C'}
                              </div>
                              <div className="fw-semibold">{app.jobId?.companyName || 'N/A'}</div>
                            </div>
                          </td>
                          <td>{app.jobId?.title || 'N/A'}</td>
                          <td>{app.jobId?.salary || 'N/A'}</td>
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
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center text-muted py-4">
                  <i className="bi bi-inbox display-4"></i>
                  <p>No applications yet. Start applying for jobs!</p>
                  <button className="btn btn-primary">Browse Jobs</button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Selected Jobs */}
        <div className="col-lg-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">🎉 Selected Jobs</h5>
            </div>
            <div className="card-body">
              {selectedJobs.length > 0 ? (
                selectedJobs.map((job, index) => (
                  <div key={index} className="alert alert-success mb-3" role="alert">
                    <div className="d-flex align-items-center">
                      <i className="bi bi-trophy-fill me-3"></i>
                      <div>
                        <h6 className="alert-heading mb-1">{job.jobId?.title}</h6>
                        <p className="mb-1">{job.jobId?.companyName}</p>
                        <small className="text-muted">Package: {job.jobId?.salary}</small>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted py-4">
                  <i className="bi bi-trophy display-4 opacity-50"></i>
                  <p>No selections yet. Keep applying!</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card mt-4">
            <div className="card-header">
              <h5 className="mb-0">Quick Actions</h5>
            </div>
            <div className="card-body">
              <div className="d-grid gap-2">
                <button className="btn btn-primary">
                  <i className="bi bi-search me-2"></i>Search Jobs
                </button>
                <button className="btn btn-success">
                  <i className="bi bi-pencil me-2"></i>Update Profile
                </button>
                <button className="btn btn-info">
                  <i className="bi bi-book me-2"></i>Practice Materials
                </button>
                <button className="btn btn-warning">
                  <i className="bi bi-file-earmark-text me-2"></i>View Applications
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
