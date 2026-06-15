import React, { useState, useEffect } from 'react';
import { coordinatorAPI, companyAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const CoordinatorCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    description: '',
    industry: '',
    size: '',
    foundedYear: '',
    verificationStatus: 'Pending'
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const response = await coordinatorAPI.getAllCompanies();
      if (response.data.success) {
        setCompanies(response.data.data || []);
      }
    } catch (err) {
      setError('Failed to load companies');
      console.error('Companies error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const response = await coordinatorAPI.createCompany(formData);
      if (response.data.success) {
        toast.success('Company created successfully!');
        setShowCreateModal(false);
        resetForm();
        fetchCompanies();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create company');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateCompany = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const response = await coordinatorAPI.updateCompany(selectedCompany._id, formData);
      if (response.data.success) {
        toast.success('Company updated successfully!');
        setShowEditModal(false);
        resetForm();
        fetchCompanies();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update company');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyCompany = async (companyId) => {
    try {
      const response = await coordinatorAPI.verifyCompany(companyId);
      if (response.data.success) {
        toast.success('Company verified successfully!');
        fetchCompanies();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to verify company');
    }
  };

  const handleEditCompany = (company) => {
    setSelectedCompany(company);
    setFormData({
      name: company.companyName,
      email: company.email,
      phone: company.phone,
      location: company.location,
      website: company.website,
      description: company.description,
      industry: company.industry,
      size: company.size,
      foundedYear: company.foundedYear,
      verificationStatus: company.verificationStatus
    });
    setShowEditModal(true);
  };

  const handleDeleteCompany = async (companyId) => {
    if (window.confirm('Are you sure you want to delete this company?')) {
      try {
        const response = await coordinatorAPI.deleteCompany(companyId);
        if (response.data.success) {
          toast.success('Company deleted successfully!');
          fetchCompanies();
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete company');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      description: '',
      industry: '',
      size: '',
      foundedYear: '',
      verificationStatus: 'Pending'
    });
    setSelectedCompany(null);
  };

  const getVerificationBadge = (status) => {
    switch (status) {
      case 'Verified':
        return 'bg-success';
      case 'Pending':
        return 'bg-warning';
      case 'Rejected':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading companies..." />;
  }

  if (error) {
    return (
      <div className="container-fluid">
        <div className="alert alert-danger">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Company Management</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <i className="bi bi-plus-circle me-2"></i>Add Company
        </button>
      </div>

      {/* Companies List */}
      {companies.length > 0 ? (
        <div className="row">
          {companies.map((company) => (
            <div key={company._id} className="col-lg-4 col-md-6 mb-4">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h5 className="card-title text-primary">{company.companyName}</h5>
                    <span className={`badge ${getVerificationBadge(company.verificationStatus)}`}>
                      {company.verificationStatus}
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <p className="card-text text-muted small">
                      {company.description?.substring(0, 100)}...
                    </p>
                  </div>

                  <div className="row mb-3">
                    <div className="col-12">
                      <small className="text-muted d-block">
                        <i className="bi bi-envelope me-1"></i>Email
                      </small>
                      <div className="fw-semibold">{company.email}</div>
                    </div>
                    <div className="col-12">
                      <small className="text-muted d-block">
                        <i className="bi bi-geo-alt me-1"></i>Location
                      </small>
                      <div className="fw-semibold">{company.location}</div>
                    </div>
                    <div className="col-12">
                      <small className="text-muted d-block">
                        <i className="bi bi-building me-1"></i>Industry
                      </small>
                      <div className="fw-semibold">{company.industry}</div>
                    </div>
                    <div className="col-12">
                      <small className="text-muted d-block">
                        <i className="bi bi-people me-1"></i>Size
                      </small>
                      <div className="fw-semibold">{company.size}</div>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-muted small">
                      <i className="bi bi-calendar me-1"></i>
                      Founded: {company.foundedYear}
                    </div>
                    <div>
                      {company.verificationStatus !== 'Verified' && (
                        <button 
                          className="btn btn-success btn-sm me-2"
                          onClick={() => handleVerifyCompany(company._id)}
                        >
                          <i className="bi bi-check-circle me-1"></i>Verify
                        </button>
                      )}
                      <button 
                        className="btn btn-outline-primary btn-sm me-2"
                        onClick={() => handleEditCompany(company)}
                      >
                        <i className="bi bi-pencil me-1"></i>Edit
                      </button>
                      <button 
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDeleteCompany(company._id)}
                      >
                        <i className="bi bi-trash me-1"></i>Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5">
          <i className="bi bi-building display-1 text-muted"></i>
          <h4 className="mt-3 text-muted">No Companies Found</h4>
          <p className="text-muted">Start by adding your first company.</p>
        </div>
      )}

      {/* Create Company Modal */}
      {showCreateModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add New Company</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowCreateModal(false)}
                ></button>
              </div>
              <form onSubmit={handleCreateCompany}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="name" className="form-label">Company Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="email" className="form-label">Email *</label>
                      <input
                        type="email"
                        className="form-control"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="phone" className="form-label">Phone</label>
                      <input
                        type="tel"
                        className="form-control"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="location" className="form-label">Location *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="website" className="form-label">Website</label>
                      <input
                        type="url"
                        className="form-control"
                        id="website"
                        name="website"
                        value={formData.website}
                        onChange={(e) => setFormData({...formData, website: e.target.value})}
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="industry" className="form-label">Industry</label>
                      <input
                        type="text"
                        className="form-control"
                        id="industry"
                        name="industry"
                        value={formData.industry}
                        onChange={(e) => setFormData({...formData, industry: e.target.value})}
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="size" className="form-label">Company Size</label>
                      <select
                        className="form-select"
                        id="size"
                        name="size"
                        value={formData.size}
                        onChange={(e) => setFormData({...formData, size: e.target.value})}
                      >
                        <option value="">Select Size</option>
                        <option value="1-10">1-10</option>
                        <option value="11-50">11-50</option>
                        <option value="51-200">51-200</option>
                        <option value="201-500">201-500</option>
                        <option value="500+">500+</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="foundedYear" className="form-label">Founded Year</label>
                      <input
                        type="number"
                        className="form-control"
                        id="foundedYear"
                        name="foundedYear"
                        value={formData.foundedYear}
                        onChange={(e) => setFormData({...formData, foundedYear: e.target.value})}
                        min="1800"
                        max={new Date().getFullYear()}
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="description" className="form-label">Description</label>
                      <textarea
                        className="form-control"
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        rows="3"
                      ></textarea>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Creating...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-plus-circle me-2"></i>
                        Create Company
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Company Modal */}
      {showEditModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Company</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowEditModal(false)}
                ></button>
              </div>
              <form onSubmit={handleUpdateCompany}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="edit-name" className="form-label">Company Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="edit-name"
                        name="name"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-email" className="form-label">Email *</label>
                      <input
                        type="email"
                        className="form-control"
                        id="edit-email"
                        name="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-phone" className="form-label">Phone</label>
                      <input
                        type="tel"
                        className="form-control"
                        id="edit-phone"
                        name="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-location" className="form-label">Location *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="edit-location"
                        name="location"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="edit-website" className="form-label">Website</label>
                      <input
                        type="url"
                        className="form-control"
                        id="edit-website"
                        name="website"
                        value={formData.website}
                        onChange={(e) => setFormData({...formData, website: e.target.value})}
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-industry" className="form-label">Industry</label>
                      <input
                        type="text"
                        className="form-control"
                        id="edit-industry"
                        name="industry"
                        value={formData.industry}
                        onChange={(e) => setFormData({...formData, industry: e.target.value})}
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-size" className="form-label">Company Size</label>
                      <select
                        className="form-select"
                        id="edit-size"
                        name="size"
                        value={formData.size}
                        onChange={(e) => setFormData({...formData, size: e.target.value})}
                      >
                        <option value="">Select Size</option>
                        <option value="1-10">1-10</option>
                        <option value="11-50">11-50</option>
                        <option value="51-200">51-200</option>
                        <option value="201-500">201-500</option>
                        <option value="500+">500+</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="edit-foundedYear" className="form-label">Founded Year</label>
                      <input
                        type="number"
                        className="form-control"
                        id="edit-foundedYear"
                        name="foundedYear"
                        value={formData.foundedYear}
                        onChange={(e) => setFormData({...formData, foundedYear: e.target.value})}
                        min="1800"
                        max={new Date().getFullYear()}
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="edit-description" className="form-label">Description</label>
                      <textarea
                        className="form-control"
                        id="edit-description"
                        name="description"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        rows="3"
                      ></textarea>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setShowEditModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Updating...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-pencil me-2"></i>
                        Update Company
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoordinatorCompanies;
