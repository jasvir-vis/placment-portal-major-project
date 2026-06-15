import React, { useState, useEffect } from 'react';
import { placementResultAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const CoordinatorPlacementResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    resultStatus: '',
    resultType: ''
  });

  const [formData, setFormData] = useState({
    student: '',
    job: '',
    application: '',
    resultStatus: 'Not Processed',
    resultType: 'Campus Placement',
    packageDetails: {
      ctc: '',
      base: '',
      variable: '',
      bonus: '',
      currency: 'LPA'
    },
    location: '',
    joiningDate: '',
    remarks: ''
  });

  useEffect(() => {
    fetchResults();
  }, [filters]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await placementResultAPI.getPlacementResults(filters);
      if (response.data.success) {
        setResults(response.data.data.placementResults);
        setPagination(response.data.data.pagination);
      }
    } catch (error) {
      toast.error('Failed to fetch placement results');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateResult = async () => {
    try {
      const response = await placementResultAPI.createPlacementResult(formData);
      if (response.data.success) {
        toast.success('Placement result created successfully');
        setShowCreateModal(false);
        resetForm();
        fetchResults();
      }
    } catch (error) {
      toast.error('Failed to create placement result');
    }
  };

  const handleUpdateResult = async () => {
    try {
      const response = await placementResultAPI.updatePlacementResult(selectedResult._id, formData);
      if (response.data.success) {
        toast.success('Placement result updated successfully');
        setShowEditModal(false);
        resetForm();
        fetchResults();
      }
    } catch (error) {
      toast.error('Failed to update placement result');
    }
  };

  const handleDeleteResult = async (id) => {
    if (window.confirm('Are you sure you want to delete this placement result?')) {
      try {
        const response = await placementResultAPI.deletePlacementResult(id);
        if (response.data.success) {
          toast.success('Placement result deleted successfully');
          fetchResults();
        }
      } catch (error) {
        toast.error('Failed to delete placement result');
      }
    }
  };

  const handleEditResult = (result) => {
    setSelectedResult(result);
    setFormData({
      student: result.student._id,
      job: result.job._id,
      application: result.application._id,
      resultStatus: result.resultStatus,
      resultType: result.resultType,
      packageDetails: result.packageDetails,
      location: result.location,
      joiningDate: result.joiningDate ? new Date(result.joiningDate).toISOString().split('T')[0] : '',
      remarks: result.remarks
    });
    setShowEditModal(true);
  };

  const handleMakePublic = async (id) => {
    try {
      const response = await placementResultAPI.makeResultPublic(id);
      if (response.data.success) {
        toast.success('Result made public successfully');
        fetchResults();
      }
    } catch (error) {
      toast.error('Failed to make result public');
    }
  };

  const resetForm = () => {
    setFormData({
      student: '',
      job: '',
      application: '',
      resultStatus: 'Not Processed',
      resultType: 'Campus Placement',
      packageDetails: {
        ctc: '',
        base: '',
        variable: '',
        bonus: '',
        currency: 'LPA'
      },
      location: '',
      joiningDate: '',
      remarks: ''
    });
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
      page: 1
    });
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
    return <LoadingSpinner />;
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Placement Results Management</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <i className="bi bi-plus-circle me-2"></i>
          Add Result
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row">
            <div className="col-md-3">
              <label className="form-label">Result Status</label>
              <select
                className="form-select"
                name="resultStatus"
                value={filters.resultStatus}
                onChange={handleFilterChange}
              >
                <option value="">All Status</option>
                <option value="Not Processed">Not Processed</option>
                <option value="Under Review">Under Review</option>
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
                <option value="On Hold">On Hold</option>
                <option value="Offer Extended">Offer Extended</option>
                <option value="Offer Accepted">Offer Accepted</option>
                <option value="Offer Declined">Offer Declined</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Result Type</label>
              <select
                className="form-select"
                name="resultType"
                value={filters.resultType}
                onChange={handleFilterChange}
              >
                <option value="">All Types</option>
                <option value="Campus Placement">Campus Placement</option>
                <option value="Pool Campus">Pool Campus</option>
                <option value="Off Campus">Off Campus</option>
                <option value="Internship">Internship</option>
                <option value="Full Time">Full Time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="card">
        <div className="card-body">
          {results.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Job</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th>Type</th>
                    <th>Package</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result) => (
                    <tr key={result._id}>
                      <td>
                        <div>
                          <strong>{result.student.name}</strong>
                          <br />
                          <small className="text-muted">{result.student.rollNumber}</small>
                        </div>
                      </td>
                      <td>
                        <div>
                          <strong>{result.job.title}</strong>
                          <br />
                          <small className="text-muted">{result.job.position}</small>
                        </div>
                      </td>
                      <td>{result.company.name}</td>
                      <td>
                        <span className={`badge bg-${getStatusBadge(result.resultStatus)}`}>
                          {result.resultStatus}
                        </span>
                      </td>
                      <td>{result.resultType}</td>
                      <td>
                        {result.packageDetails.ctc ? 
                          `${result.packageDetails.ctc} ${result.packageDetails.currency}` : 
                          'N/A'
                        }
                      </td>
                      <td>
                        <div className="btn-group">
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => handleEditResult(result)}
                            title="Edit"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => handleDeleteResult(result._id)}
                            title="Delete"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                          {!result.isPublic && (
                            <button
                              className="btn btn-outline-success btn-sm"
                              onClick={() => handleMakePublic(result._id)}
                              title="Make Public"
                            >
                              <i className="bi bi-eye"></i>
                            </button>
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
              <i className="bi bi-clipboard2-data display-1 text-muted"></i>
              <h5 className="mt-3 text-muted">No placement results found</h5>
              <p className="text-muted">Create your first placement result to get started.</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Create Placement Result</h5>
                <button className="btn-close" onClick={() => setShowCreateModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <label className="form-label">Student ID</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.student}
                      onChange={(e) => setFormData({...formData, student: e.target.value})}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Job ID</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.job}
                      onChange={(e) => setFormData({...formData, job: e.target.value})}
                    />
                  </div>
                  <div className="col-md-6 mt-3">
                    <label className="form-label">Application ID</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.application}
                      onChange={(e) => setFormData({...formData, application: e.target.value})}
                    />
                  </div>
                  <div className="col-md-6 mt-3">
                    <label className="form-label">Result Status</label>
                    <select
                      className="form-select"
                      value={formData.resultStatus}
                      onChange={(e) => setFormData({...formData, resultStatus: e.target.value})}
                    >
                      <option value="Not Processed">Not Processed</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Selected">Selected</option>
                      <option value="Rejected">Rejected</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Offer Extended">Offer Extended</option>
                      <option value="Offer Accepted">Offer Accepted</option>
                      <option value="Offer Declined">Offer Declined</option>
                    </select>
                  </div>
                  <div className="col-md-6 mt-3">
                    <label className="form-label">Result Type</label>
                    <select
                      className="form-select"
                      value={formData.resultType}
                      onChange={(e) => setFormData({...formData, resultType: e.target.value})}
                    >
                      <option value="Campus Placement">Campus Placement</option>
                      <option value="Pool Campus">Pool Campus</option>
                      <option value="Off Campus">Off Campus</option>
                      <option value="Internship">Internship</option>
                      <option value="Full Time">Full Time</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>
                  <div className="col-md-6 mt-3">
                    <label className="form-label">CTC (LPA)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={formData.packageDetails.ctc}
                      onChange={(e) => setFormData({
                        ...formData, 
                        packageDetails: {...formData.packageDetails, ctc: e.target.value}
                      })}
                    />
                  </div>
                  <div className="col-md-12 mt-3">
                    <label className="form-label">Location</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                    />
                  </div>
                  <div className="col-md-6 mt-3">
                    <label className="form-label">Joining Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.joiningDate}
                      onChange={(e) => setFormData({...formData, joiningDate: e.target.value})}
                    />
                  </div>
                  <div className="col-md-12 mt-3">
                    <label className="form-label">Remarks</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={formData.remarks}
                      onChange={(e) => setFormData({...formData, remarks: e.target.value})}
                    ></textarea>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleCreateResult}>
                  Create Result
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Placement Result</h5>
                <button className="btn-close" onClick={() => setShowEditModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <label className="form-label">Result Status</label>
                    <select
                      className="form-select"
                      value={formData.resultStatus}
                      onChange={(e) => setFormData({...formData, resultStatus: e.target.value})}
                    >
                      <option value="Not Processed">Not Processed</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Selected">Selected</option>
                      <option value="Rejected">Rejected</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Offer Extended">Offer Extended</option>
                      <option value="Offer Accepted">Offer Accepted</option>
                      <option value="Offer Declined">Offer Declined</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Result Type</label>
                    <select
                      className="form-select"
                      value={formData.resultType}
                      onChange={(e) => setFormData({...formData, resultType: e.target.value})}
                    >
                      <option value="Campus Placement">Campus Placement</option>
                      <option value="Pool Campus">Pool Campus</option>
                      <option value="Off Campus">Off Campus</option>
                      <option value="Internship">Internship</option>
                      <option value="Full Time">Full Time</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>
                  <div className="col-md-6 mt-3">
                    <label className="form-label">CTC (LPA)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={formData.packageDetails.ctc}
                      onChange={(e) => setFormData({
                        ...formData, 
                        packageDetails: {...formData.packageDetails, ctc: e.target.value}
                      })}
                    />
                  </div>
                  <div className="col-md-6 mt-3">
                    <label className="form-label">Location</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                    />
                  </div>
                  <div className="col-md-6 mt-3">
                    <label className="form-label">Joining Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.joiningDate}
                      onChange={(e) => setFormData({...formData, joiningDate: e.target.value})}
                    />
                  </div>
                  <div className="col-md-12 mt-3">
                    <label className="form-label">Remarks</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={formData.remarks}
                      onChange={(e) => setFormData({...formData, remarks: e.target.value})}
                    ></textarea>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleUpdateResult}>
                  Update Result
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoordinatorPlacementResults;
