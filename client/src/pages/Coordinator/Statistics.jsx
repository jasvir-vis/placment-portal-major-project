import React, { useState, useEffect } from 'react';
import { coordinatorAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const CoordinatorStatistics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      const response = await coordinatorAPI.getStatistics();
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      setError('Failed to load statistics');
      console.error('Statistics error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading statistics..." />;
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <i className="bi bi-exclamation-triangle me-2"></i>
        {error}
      </div>
    );
  }

  const {
    studentStats,
    applicationStats,
    jobStats,
    placementStats,
    branchWiseStats,
    companyStats
  } = stats || {};

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Placement Statistics</h2>
        <button className="btn btn-primary" onClick={fetchStatistics}>
          <i className="bi bi-arrow-clockwise me-2"></i>Refresh
        </button>
      </div>

      {/* Overview Stats */}
      <div className="row mb-4">
        <div className="col-xl-3 col-md-6 mb-3">
          <div className="card stat-card">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="text-white-50">Total Students</h6>
                  <div className="stat-number">{studentStats?.totalStudents || 0}</div>
                  <small className="text-white-50">
                    {studentStats?.pendingStudents || 0} pending approval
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
                  <div className="stat-number">{placementStats?.placedStudents || 0}</div>
                  <small className="text-white-50">
                    {studentStats?.totalStudents > 0 ? 
                      `${Math.round((placementStats?.placedStudents / studentStats?.totalStudents) * 100)}% placement rate` :
                      '0% placement rate'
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
                  <div className="stat-number">{jobStats?.activeJobs || 0}</div>
                  <small className="text-white-50">
                    {jobStats?.totalCompanies || 0} companies recruiting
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
                  <h6 className="text-white-50">Total Applications</h6>
                  <div className="stat-number">{applicationStats?.totalApplications || 0}</div>
                  <small className="text-white-50">
                    {applicationStats?.selectedApplications || 0} selected
                  </small>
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
        {/* Application Status Distribution */}
        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Application Status Distribution</h5>
            </div>
            <div className="card-body">
              {applicationStats?.statusDistribution?.length > 0 ? (
                applicationStats.statusDistribution.map((stat, index) => (
                  <div key={index} className="d-flex justify-content-between align-items-center mb-3">
                    <span className="text-capitalize">{stat._id}</span>
                    <div>
                      <span className={`badge me-2 ${
                        stat._id === 'Selected' ? 'bg-success' :
                        stat._id === 'Rejected' ? 'bg-danger' :
                        stat._id === 'Shortlisted' ? 'bg-warning' :
                        'bg-primary'
                      }`}>{stat.count}</span>
                      <div className="progress" style={{width: '120px', height: '8px'}}>
                        <div 
                          className={`progress-bar ${
                            stat._id === 'Selected' ? 'bg-success' :
                            stat._id === 'Rejected' ? 'bg-danger' :
                            stat._id === 'Shortlisted' ? 'bg-warning' :
                            'bg-primary'
                          }`} 
                          style={{width: `${(stat.count / applicationStats.totalApplications) * 100}%`}}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted">No application data available</p>
              )}
            </div>
          </div>
        </div>

        {/* Branch-wise Statistics */}
        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Branch-wise Statistics</h5>
            </div>
            <div className="card-body">
              {branchWiseStats?.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>Branch</th>
                        <th>Total</th>
                        <th>Placed</th>
                        <th>Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {branchWiseStats.map((branch, index) => (
                        <tr key={index}>
                          <td>{branch._id}</td>
                          <td>{branch.total}</td>
                          <td>
                            <span className="badge bg-success">{branch.placed}</span>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <span className="badge bg-info me-2">
                                {branch.total > 0 ? Math.round((branch.placed / branch.total) * 100) : 0}%
                              </span>
                              <div className="progress" style={{width: '60px', height: '6px'}}>
                                <div 
                                  className="progress-bar bg-info" 
                                  style={{width: `${branch.total > 0 ? (branch.placed / branch.total) * 100 : 0}%`}}
                                ></div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-muted">No branch data available</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Top Companies */}
        <div className="col-lg-8 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Top Recruiting Companies</h5>
            </div>
            <div className="card-body">
              {companyStats?.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>Company</th>
                        <th>Jobs Posted</th>
                        <th>Applications</th>
                        <th>Selected</th>
                        <th>Selection Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {companyStats.map((company, index) => (
                        <tr key={index}>
                          <td>{company._id}</td>
                          <td>
                            <span className="badge bg-primary">{company.jobsCount}</span>
                          </td>
                          <td>
                            <span className="badge bg-info">{company.applicationsCount}</span>
                          </td>
                          <td>
                            <span className="badge bg-success">{company.selectedCount}</span>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <span className="badge bg-warning me-2">
                                {company.applicationsCount > 0 ? 
                                  Math.round((company.selectedCount / company.applicationsCount) * 100) : 0}%
                              </span>
                              <div className="progress" style={{width: '80px', height: '6px'}}>
                                <div 
                                  className="progress-bar bg-warning" 
                                  style={{width: `${company.applicationsCount > 0 ? (company.selectedCount / company.applicationsCount) * 100 : 0}%`}}
                                ></div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-muted">No company data available</p>
              )}
            </div>
          </div>
        </div>

        {/* Year-wise Placement */}
        <div className="col-lg-4 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Year-wise Placement</h5>
            </div>
            <div className="card-body">
              {studentStats?.yearWiseStats?.length > 0 ? (
                studentStats.yearWiseStats.map((year, index) => (
                  <div key={index} className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span>{year._id} Year</span>
                      <span className="badge bg-primary">{year.total} students</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted">Placed: {year.placed}</span>
                      <span className="badge bg-success">
                        {year.total > 0 ? Math.round((year.placed / year.total) * 100) : 0}%
                      </span>
                    </div>
                    <div className="progress mt-1" style={{height: '8px'}}>
                      <div 
                        className="progress-bar bg-success" 
                        style={{width: `${year.total > 0 ? (year.placed / year.total) * 100 : 0}%`}}
                      ></div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted">No year-wise data available</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Additional Insights */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Key Insights</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-4">
                  <div className="alert alert-info" role="alert">
                    <h6 className="alert-heading">
                      <i className="bi bi-info-circle me-2"></i>Average CGPA
                    </h6>
                    <p className="mb-0">
                      {placementStats?.averageCGPA ? placementStats.averageCGPA.toFixed(2) : 'N/A'} 
                      {placementStats?.placedStudentsCGPA && 
                        ` (Placed: ${placementStats.placedStudentsCGPA.toFixed(2)})`
                      }
                    </p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="alert alert-success" role="alert">
                    <h6 className="alert-heading">
                      <i className="bi bi-trophy me-2"></i>Top Package
                    </h6>
                    <p className="mb-0">
                      {placementStats?.highestPackage || 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="alert alert-warning" role="alert">
                    <h6 className="alert-heading">
                      <i className="bi bi-graph-up me-2"></i>Growth Rate
                    </h6>
                    <p className="mb-0">
                      {placementStats?.growthRate ? 
                        `${placementStats.growthRate.toFixed(1)}%` : 
                        'N/A'
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoordinatorStatistics;
