import React, { useState, useEffect } from 'react';
import { placementResultAPI, studentAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

const StudentResults = () => {
  const { user } = useAuth();
  const [placementResults, setPlacementResults] = useState([]);
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('placement');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);

  useEffect(() => {
    if (activeTab === 'placement') {
      fetchPlacementResults();
    } else {
      fetchTestResults();
    }
  }, [activeTab]);

  const fetchPlacementResults = async () => {
    try {
      setLoading(true);
      console.log('Fetching placement results for student:', user._id);
      const response = await placementResultAPI.getStudentResults(user._id);
      console.log('Placement results API response:', response.data);
      
      if (response.data.success) {
        console.log('Placement results data:', response.data.data);
        setPlacementResults(response.data.data.placementResults || []);
      } else {
        console.error('Placement results fetch failed:', response.data.message);
        setError(response.data.message || 'Failed to load placement results');
      }
    } catch (err) {
      setError('Failed to load placement results');
      console.error('Placement results error:', err);
      console.error('Error response:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const fetchTestResults = async () => {
    try {
      setLoading(true);
      console.log('Fetching test results...');
      const response = await studentAPI.getResults();
      console.log('Test results API response:', response.data);
      
      if (response.data.success) {
        console.log('Test results data:', response.data.data);
        setTestResults(response.data.data || []);
      } else {
        console.error('Test results fetch failed:', response.data.message);
        setError(response.data.message || 'Failed to load test results');
      }
    } catch (err) {
      setError('Failed to load test results');
      console.error('Test results error:', err);
      console.error('Error response:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (result) => {
    setSelectedResult(result);
    setShowDetailsModal(true);
  };

  const getStatusBadge = (status) => {
    const colors = {
      'Not Processed': 'secondary',
      'Under Review': 'warning',
      'Selected': 'success',
      'Rejected': 'danger',
      'On Hold': 'info',
      'Offer Extended': 'primary',
      'Offer Accepted': 'success',
      'Offer Declined': 'danger'
    };
    return colors[status] || 'secondary';
  };

  if (loading) {
    return <LoadingSpinner text="Loading results..." />;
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
        <h2 className="mb-0">My Results</h2>
        <div className="text-muted">
          <i className="bi bi-clipboard-data me-2"></i>
          Placement: {placementResults.length} | Tests: {testResults.length}
        </div>
      </div>

      {/* Tab Navigation */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'placement' ? 'active' : ''}`}
            onClick={() => setActiveTab('placement')}
          >
            <i className="bi bi-briefcase me-2"></i>
            Placement Results
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'test' ? 'active' : ''}`}
            onClick={() => setActiveTab('test')}
          >
            <i className="bi bi-file-earmark-text me-2"></i>
            Test Results
          </button>
        </li>
      </ul>

      {/* Placement Results Tab */}
      {activeTab === 'placement' && (
        <div>
          {placementResults.length > 0 ? (
            <div className="row">
              {placementResults.map((result, index) => (
                <div key={index} className="col-lg-6 mb-4">
                  <div className={`card h-100 ${result.resultStatus === 'Selected' || result.resultStatus === 'Offer Accepted' ? 'border-success' : 'border-secondary'}`}>
                    <div className="card-body">
                      <div className="text-center mb-4">
                        <div className={`rounded-circle text-white d-flex align-items-center justify-content-center mx-auto mb-3 ${result.resultStatus === 'Selected' || result.resultStatus === 'Offer Accepted' ? 'bg-success' : 'bg-secondary'}`} style={{width: '80px', height: '80px'}}>
                          <i className={`bi ${result.resultStatus === 'Selected' || result.resultStatus === 'Offer Accepted' ? 'bi-trophy' : 'bi-hourglass'} display-4`}></i>
                        </div>
                        <h4 className={`mb-2 ${result.resultStatus === 'Selected' || result.resultStatus === 'Offer Accepted' ? 'text-success' : 'text-secondary'}`}>
                          {result.resultStatus === 'Selected' || result.resultStatus === 'Offer Accepted' ? 'Congratulations! 🎉' : result.resultStatus}
                        </h4>
                        <h5 className="card-title text-primary mb-1">{result.job.title}</h5>
                        <h6 className="card-subtitle mb-3 text-muted">
                          {result.company.name}
                        </h6>
                        <span className={`badge bg-${getStatusBadge(result.resultStatus)}`}>
                          {result.resultStatus}
                        </span>
                      </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">Package</small>
                      <strong className={`fs-5 ${result.resultStatus === 'Selected' || result.resultStatus === 'Offer Accepted' ? 'text-success' : 'text-secondary'}`}>
                        {result.packageDetails.ctc ? `${result.packageDetails.ctc} ${result.packageDetails.currency}` : 'N/A'}
                      </strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Location</small>
                      <strong>{result.location || 'N/A'}</strong>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">Job Type</small>
                      <strong>{result.resultType}</strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Joining Date</small>
                      <strong>{result.joiningDate ? new Date(result.joiningDate).toLocaleDateString() : 'N/A'}</strong>
                    </div>
                  </div>

                  {result.remarks && (
                    <div className="mb-3">
                      <small className="text-muted d-block">Remarks</small>
                      <p className="mb-0">{result.remarks}</p>
                    </div>
                  )}

                  <div className="d-grid">
                    <button 
                      className="btn btn-outline-primary"
                      onClick={() => handleViewDetails(result)}
                    >
                      <i className="bi bi-eye me-2"></i>
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5">
          <i className="bi bi-briefcase display-1 text-muted"></i>
          <h5 className="mt-3 text-muted">No placement results found</h5>
          <p className="text-muted">Your placement results will appear here once they are available.</p>
        </div>
      )}
    </div>
  )}

      {/* Test Results Tab */}
      {activeTab === 'test' && (
        <div>
          {testResults.length > 0 ? (
            <div className="row">
              {testResults.map((result, index) => (
                <div key={index} className="col-lg-6 mb-4">
                  <div className="card h-100 border-info">
                    <div className="card-body">
                      <div className="text-center mb-4">
                        <div className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '80px', height: '80px'}}>
                          <i className="bi bi-file-earmark-text display-4"></i>
                        </div>
                        <h4 className="text-info mb-2">Test Completed</h4>
                        <h5 className="card-title text-primary mb-1">{result.testId?.title}</h5>
                        <h6 className="card-subtitle mb-3 text-muted">
                          {result.testId?.companyName}
                        </h6>
                      </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">Score</small>
                      <strong className="text-info fs-5">{result.score}/{result.totalMarks}</strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Percentage</small>
                      <strong>{((result.score / result.totalMarks) * 100).toFixed(2)}%</strong>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">Status</small>
                      <strong className={result.passed ? 'text-success' : 'text-danger'}>
                        {result.passed ? 'Passed' : 'Failed'}
                      </strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Date</small>
                      <strong>{new Date(result.completedAt).toLocaleDateString()}</strong>
                    </div>
                  </div>

                  <div className="d-grid">
                    <button 
                      className="btn btn-outline-info"
                      onClick={() => handleViewDetails(result)}
                    >
                      <i className="bi bi-eye me-2"></i>
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5">
          <i className="bi bi-file-earmark-text display-1 text-muted"></i>
          <h5 className="mt-3 text-muted">No test results found</h5>
          <p className="text-muted">Your test results will appear here once you complete tests.</p>
        </div>
      )}
    </div>
  )}

      {/* Details Modal */}
      {showDetailsModal && selectedResult && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {activeTab === 'placement' ? 'Placement Result Details' : 'Test Result Details'}
                </h5>
                <button className="btn-close" onClick={() => setShowDetailsModal(false)}></button>
              </div>
              <div className="modal-body">
                {activeTab === 'placement' ? (
                  <div>
                    <div className="row mb-3">
                      <div className="col-md-6">
                        <strong>Student Name:</strong>
                        <p>{selectedResult.student.name}</p>
                      </div>
                      <div className="col-md-6">
                        <strong>Roll Number:</strong>
                        <p>{selectedResult.student.rollNumber}</p>
                      </div>
                      <div className="col-md-6">
                        <strong>Job Title:</strong>
                        <p>{selectedResult.job.title}</p>
                      </div>
                      <div className="col-md-6">
                        <strong>Company:</strong>
                        <p>{selectedResult.company.name}</p>
                      </div>
                      <div className="col-md-6">
                        <strong>Result Status:</strong>
                        <p><span className={`badge bg-${getStatusBadge(selectedResult.resultStatus)}`}>{selectedResult.resultStatus}</span></p>
                      </div>
                      <div className="col-md-6">
                        <strong>Result Type:</strong>
                        <p>{selectedResult.resultType}</p>
                      </div>
                      {selectedResult.packageDetails.ctc && (
                        <div className="col-md-6">
                          <strong>Package:</strong>
                          <p>{selectedResult.packageDetails.ctc} {selectedResult.packageDetails.currency}</p>
                        </div>
                      )}
                      {selectedResult.location && (
                        <div className="col-md-6">
                          <strong>Location:</strong>
                          <p>{selectedResult.location}</p>
                        </div>
                      )}
                      {selectedResult.joiningDate && (
                        <div className="col-md-6">
                          <strong>Joining Date:</strong>
                          <p>{new Date(selectedResult.joiningDate).toLocaleDateString()}</p>
                        </div>
                      )}
                      {selectedResult.remarks && (
                        <div className="col-12">
                          <strong>Remarks:</strong>
                          <p>{selectedResult.remarks}</p>
                        </div>
                      )}
                    </div>
                    {selectedResult.statusHistory && selectedResult.statusHistory.length > 0 && (
                      <div className="mt-4">
                        <h6>Status History</h6>
                        <div className="table-responsive">
                          <table className="table table-sm">
                            <thead>
                              <tr>
                                <th>Status</th>
                                <th>Changed By</th>
                                <th>Date</th>
                                <th>Remarks</th>
                              </tr>
                            </thead>
                            <tbody>
                              {selectedResult.statusHistory.map((history, index) => (
                                <tr key={index}>
                                  <td><span className={`badge bg-${getStatusBadge(history.status)}`}>{history.status}</span></td>
                                  <td>{history.changedBy.name}</td>
                                  <td>{new Date(history.changedAt).toLocaleDateString()}</td>
                                  <td>{history.remarks || '-'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="row mb-3">
                      <div className="col-md-6">
                        <strong>Test Title:</strong>
                        <p>{selectedResult.testId?.title}</p>
                      </div>
                      <div className="col-md-6">
                        <strong>Company:</strong>
                        <p>{selectedResult.testId?.companyName}</p>
                      </div>
                      <div className="col-md-6">
                        <strong>Score:</strong>
                        <p>{selectedResult.score}/{selectedResult.totalMarks}</p>
                      </div>
                      <div className="col-md-6">
                        <strong>Percentage:</strong>
                        <p>{((selectedResult.score / selectedResult.totalMarks) * 100).toFixed(2)}%</p>
                      </div>
                      <div className="col-md-6">
                        <strong>Status:</strong>
                        <p><span className={`badge bg-${selectedResult.passed ? 'success' : 'danger'}`}>{selectedResult.passed ? 'Passed' : 'Failed'}</span></p>
                      </div>
                      <div className="col-md-6">
                        <strong>Completed At:</strong>
                        <p>{new Date(selectedResult.completedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowDetailsModal(false)}>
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

export default StudentResults;
