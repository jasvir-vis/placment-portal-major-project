import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const CompanyProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await companyAPI.getProfile();
      if (response.data.success) {
        setProfile(response.data.data);
        setFormData(response.data.data);
      }
    } catch (err) {
      console.error('Profile error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleHRContactChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      hrContact: {
        ...prev.hrContact,
        [name]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Submitting company profile:', formData);
    setSaving(true);

    try {
      const response = await companyAPI.updateProfile(formData);
      console.log('Profile update response:', response.data);
      
      if (response.data.success) {
        setProfile(response.data.data);
        setFormData(response.data.data);
        setEditing(false);
        toast.success('Profile updated successfully!');
      }
    } catch (err) {
      console.error('Profile update error:', err);
      const message = err.response?.data?.message || 'Failed to update profile';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(profile);
    setEditing(false);
  };

  const getIndustryOptions = () => [
    'IT', 'Consulting', 'Finance', 'Manufacturing', 'Healthcare', 'Education', 'Retail', 'Other'
  ];

  if (loading) {
    return <LoadingSpinner text="Loading profile..." />;
  }

  if (!profile) {
    return (
      <div className="alert alert-warning" role="alert">
        <i className="bi bi-exclamation-triangle me-2"></i>
        Profile not found. Please complete your company profile.
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Company Profile</h2>
        {!editing && (
          <button 
            className="btn btn-primary"
            onClick={() => setEditing(true)}
          >
            <i className="bi bi-pencil me-2"></i>Edit Profile
          </button>
        )}
      </div>

      <div className="row">
        <div className="col-lg-8">
          <div className="card">
            <div className="card-body">
              {editing ? (
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="companyName" className="form-label">Company Name</label>
                      <input
                        type="text"
                        className="form-control"
                        id="companyName"
                        name="companyName"
                        value={formData.companyName || ''}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="industry" className="form-label">Industry</label>
                      <select
                        className="form-select"
                        id="industry"
                        name="industry"
                        value={formData.industry || ''}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Industry</option>
                        {getIndustryOptions().map(industry => (
                          <option key={industry} value={industry}>{industry}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="headquarters" className="form-label">Headquarters</label>
                      <input
                        type="text"
                        className="form-control"
                        id="headquarters"
                        name="headquarters"
                        value={formData.headquarters || ''}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="foundedYear" className="form-label">Founded Year</label>
                      <input
                        type="number"
                        className="form-control"
                        id="foundedYear"
                        name="foundedYear"
                        value={formData.foundedYear || ''}
                        onChange={handleChange}
                        min="1800"
                        max={new Date().getFullYear()}
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="employeeCount" className="form-label">Employee Count</label>
                      <select
                        className="form-select"
                        id="employeeCount"
                        name="employeeCount"
                        value={formData.employeeCount || ''}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Employee Count</option>
                        <option value="1-10">1-10</option>
                        <option value="11-50">11-50</option>
                        <option value="51-200">51-200</option>
                        <option value="201-500">201-500</option>
                        <option value="501-1000">501-1000</option>
                        <option value="1000+">1000+</option>
                      </select>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="website" className="form-label">Website</label>
                      <input
                        type="url"
                        className="form-control"
                        id="website"
                        name="website"
                        value={formData.website || ''}
                        onChange={handleChange}
                        placeholder="https://www.example.com"
                      />
                    </div>
                    
                    <div className="col-12">
                      <label htmlFor="description" className="form-label">Company Description</label>
                      <textarea
                        className="form-control"
                        id="description"
                        name="description"
                        value={formData.description || ''}
                        onChange={handleChange}
                        rows="4"
                        required
                      ></textarea>
                    </div>
                    
                    <div className="col-12">
                      <h6 className="mt-4 mb-3">HR Contact Information</h6>
                    </div>
                    
                    <div className="col-md-4">
                      <label htmlFor="hrName" className="form-label">HR Contact Name</label>
                      <input
                        type="text"
                        className="form-control"
                        id="hrName"
                        name="name"
                        value={formData.hrContact?.name || ''}
                        onChange={handleHRContactChange}
                        required
                      />
                    </div>
                    
                    <div className="col-md-4">
                      <label htmlFor="hrEmail" className="form-label">HR Email</label>
                      <input
                        type="email"
                        className="form-control"
                        id="hrEmail"
                        name="email"
                        value={formData.hrContact?.email || ''}
                        onChange={handleHRContactChange}
                        required
                      />
                    </div>
                    
                    <div className="col-md-4">
                      <label htmlFor="hrPhone" className="form-label">HR Phone</label>
                      <input
                        type="tel"
                        className="form-control"
                        id="hrPhone"
                        name="phone"
                        value={formData.hrContact?.phone || ''}
                        onChange={handleHRContactChange}
                        placeholder="9876543210"
                        pattern="[6-9][0-9]{9}"
                        maxLength="10"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="d-flex justify-content-end mt-4">
                    <button 
                      type="button" 
                      className="btn btn-secondary me-2"
                      onClick={handleCancel}
                      disabled={saving}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check me-2"></i>Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="row">
                  <div className="col-md-6">
                    <h5 className="text-primary mb-3">Company Information</h5>
                    <table className="table table-borderless">
                      <tr>
                        <td className="text-muted">Company Name:</td>
                        <td className="fw-semibold">{profile.companyName}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Industry:</td>
                        <td>{profile.industry}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Headquarters:</td>
                        <td>{profile.headquarters}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Founded:</td>
                        <td>{profile.foundedYear || 'Not specified'}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Employees:</td>
                        <td>{profile.employeeCount || 'Not specified'}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Website:</td>
                        <td>
                          {profile.website ? (
                            <a href={profile.website} target="_blank" rel="noopener noreferrer">
                              {profile.website}
                            </a>
                          ) : 'Not specified'}
                        </td>
                      </tr>
                    </table>
                  </div>
                  
                  <div className="col-md-6">
                    <h5 className="text-primary mb-3">HR Contact</h5>
                    <table className="table table-borderless">
                      <tr>
                        <td className="text-muted">Contact Person:</td>
                        <td className="fw-semibold">{profile.hrContact?.name}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Email:</td>
                        <td>{profile.hrContact?.email}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Phone:</td>
                        <td>{profile.hrContact?.phone || 'Not provided'}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Account Status:</td>
                        <td>
                          <span className={`badge ${user?.status === 'approved' ? 'bg-success' : 'bg-warning'}`}>
                            {user?.status}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </div>
                </div>
              )}
              
              {!editing && (
                <div className="mt-4">
                  <h5 className="text-primary mb-3">Company Description</h5>
                  <p>{profile.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="col-lg-4">
          <div className="card mb-4">
            <div className="card-body text-center">
              <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '120px', height: '120px'}}>
                <i className="bi bi-building display-1"></i>
              </div>
              <h4 className="mb-1">{profile.companyName}</h4>
              <p className="text-muted">{profile.industry}</p>
              <div className="mt-3">
                <span className={`badge ${user?.status === 'approved' ? 'bg-success' : 'bg-warning'}`}>
                  {user?.status}
                </span>
              </div>
            </div>
          </div>
          
          <div className="card mb-4">
            <div className="card-body">
              <h6 className="card-title mb-3">Profile Completion</h6>
              <div className="progress mb-3" style={{height: '10px'}}>
                <div 
                  className="progress-bar bg-success" 
                  style={{width: `${profile.profileCompleted ? 100 : 75}%`}}
                ></div>
              </div>
              <small className="text-muted">
                {profile.profileCompleted ? 'Profile is complete' : 'Please complete your profile'}
              </small>
            </div>
          </div>
          
          <div className="card">
            <div className="card-body">
              <h6 className="card-title mb-3">Quick Stats</h6>
              <div className="row text-center">
                <div className="col-6">
                  <h5 className="text-primary">{profile.jobCount || 0}</h5>
                  <small className="text-muted">Active Jobs</small>
                </div>
                <div className="col-6">
                  <h5 className="text-info">{profile.applicationCount || 0}</h5>
                  <small className="text-muted">Applications</small>
                </div>
              </div>
              <div className="row text-center mt-3">
                <div className="col-6">
                  <h5 className="text-success">{profile.selectedCount || 0}</h5>
                  <small className="text-muted">Selected</small>
                </div>
                <div className="col-6">
                  <h5 className="text-warning">{profile.employees || 'N/A'}</h5>
                  <small className="text-muted">Employees</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfile;
