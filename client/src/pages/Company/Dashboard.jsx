import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const CompanyDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      console.log('Fetching company dashboard data...');
      const response = await companyAPI.getDashboard();
      console.log('Company dashboard response:', response.data);
      
      if (response.data.success) {
        console.log('Recent applications data:', response.data.data.recentApplications);
        if (response.data.data.recentApplications && response.data.data.recentApplications.length > 0) {
          console.log('First application structure:', response.data.data.recentApplications[0]);
          console.log('Student data structure:', response.data.data.recentApplications[0].studentId);
        }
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

  const { company, jobStats, applicationStats, recentApplications, totalJobs, totalApplications } = data || {};
  
  // Ensure arrays exist to prevent undefined errors
  const safeJobStats = Array.isArray(jobStats) ? jobStats : [];
  const safeApplicationStats = Array.isArray(applicationStats) ? applicationStats : [];
  const safeRecentApplications = Array.isArray(recentApplications) ? recentApplications : [];

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Company Dashboard</h2>
              </div>

      {/* Company Info Card */}
      <div className="card mb-4 border-primary">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-md-8">
              {company ? (
                <>
                  <h4 className="text-primary mb-2">{company.companyName || 'Company Name'}</h4>
                  <p className="mb-2">
                    <strong>Industry:</strong> {company.industry || 'Not specified'} | 
                    <strong> Location:</strong> {company.headquarters || 'Not specified'}
                  </p>
                  <p className="mb-2">
                    <strong>Employees:</strong> {company.employeeCount || 'Not specified'} | 
                    <strong> Founded:</strong> {company.foundedYear || 'Not specified'}
                  </p>
                  <p className="mb-0">
                    <strong>HR Contact:</strong> {company.hrContact?.name || 'Not specified'} ({company.hrContact?.email || 'Not specified'})
                  </p>
                </>
              ) : (
                <div className="alert alert-info">
                  <h5 className="alert-heading">Company Profile Not Complete</h5>
                  <p className="mb-0">Please complete your company profile to view detailed information.</p>
                </div>
              )}
            </div>
            <div className="col-md-4 text-center">
              <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto" style={{width: '80px', height: '80px'}}>
                <i className="bi bi-building display-4"></i>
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
                  <h6 className="text-white-50">Total Jobs</h6>
                  <div className="stat-number">{totalJobs}</div>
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

        <div className="col-xl-3 col-md-6 mb-3">
          <div className="card stat-card">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="text-white-50">Shortlisted</h6>
                  <div className="stat-number">
                    {safeApplicationStats.find(stat => stat._id === 'Shortlisted')?.count || 0}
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
                  <div className="stat-number">
                    {safeApplicationStats.find(stat => stat._id === 'Selected')?.count || 0}
                  </div>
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
              {safeRecentApplications.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Job</th>
                        <th>CGPA</th>
                        <th>Branch</th>
                        <th>Status</th>
                        <th>Applied On</th>
                      </tr>
                    </thead>
                    <tbody>
                      {safeRecentApplications.map((app, index) => (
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
                          <td>{app.jobId?.title || 'N/A'}</td>
                          <td>
                            <span className="badge bg-info">{app.studentId?.cgpa || 'N/A'}</span>
                          </td>
                          <td>{app.studentId?.branch || 'N/A'}</td>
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
                  <p>No applications yet. Post jobs to start receiving applications!</p>
                  <button className="btn btn-primary">Post a Job</button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Job Statistics */}
        <div className="col-lg-4">
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">Job Statistics</h5>
            </div>
            <div className="card-body">
              {safeJobStats.length > 0 ? (
                safeJobStats.map((stat, index) => (
                  <div key={index} className="d-flex justify-content-between align-items-center mb-3">
                    <span className="text-capitalize">{stat._id}</span>
                    <div>
                      <span className="badge bg-primary me-2">{stat.count}</span>
                      <div className="progress" style={{width: '100px', height: '6px'}}>
                        <div 
                          className="progress-bar bg-primary" 
                          style={{width: `${(stat.count / totalJobs) * 100}%`}}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted">No job statistics available</p>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Application Pipeline</h5>
            </div>
            <div className="card-body">
              {safeApplicationStats.length > 0 ? (
                safeApplicationStats.map((stat, index) => (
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
                    <i className="bi bi-plus-circle me-2"></i>Post New Job
                  </button>
                </div>
                <div className="col-md-3 mb-2">
                  <button className="btn btn-success w-100">
                    <i className="bi bi-pencil me-2"></i>Edit Profile
                  </button>
                </div>
                <div className="col-md-3 mb-2">
                  <button className="btn btn-info w-100">
                    <i className="bi bi-people me-2"></i>View Applicants
                  </button>
                </div>
                <div className="col-md-3 mb-2">
                  <button className="btn btn-warning w-100">
                    <i className="bi bi-graph-up me-2"></i>Analytics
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

export default CompanyDashboard;
