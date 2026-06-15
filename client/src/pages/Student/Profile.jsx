import React, { useState, useEffect } from 'react';
import { studentAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';
import { getBranchOptions } from '../../utils/branchOptions';

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [skillsInput, setSkillsInput] = useState('');
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      console.log('Fetching student profile...');
      const response = await studentAPI.getProfile();
      console.log('Student profile API response:', response.data);
      
      if (response.data.success) {
        console.log('Student profile data:', response.data.data);
        setProfile(response.data.data);
        setFormData(response.data.data);
        setSkillsInput(response.data.data.skills?.join(', ') || '');
      } else {
        console.error('Profile fetch failed:', response.data.message);
      }
    } catch (err) {
      console.error('Profile error:', err);
      console.error('Error response:', err.response?.data);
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

  const handleSkillsChange = (e) => {
    const value = e.target.value;
    setSkillsInput(value);

    const skillsArray = value
      .split(',')
      .map(skill => skill.trim())
      .filter(skill => skill.length > 0);

    setFormData(prev => ({
      ...prev,
      skills: skillsArray
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Submitting student profile data:', formData);
    setSaving(true);

    try {
      const response = await studentAPI.updateProfile(formData);
      console.log('Profile update response:', response.data);
      
      if (response.data.success) {
        setProfile(response.data.data);
        setFormData(response.data.data);
        setSkillsInput(response.data.data.skills?.join(', ') || '');
        setEditing(false);
        toast.success('Profile updated successfully!');
      } else {
        console.error('Profile update failed:', response.data.message);
        toast.error(response.data.message || 'Failed to update profile');
      }
    } catch (err) {
      console.error('Profile submission error:', err);
      console.error('Error response:', err.response?.data);
      const message = err.response?.data?.message || 'Failed to update profile';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(profile);
    setSkillsInput(profile?.skills?.join(', ') || '');
    setEditing(false);
  };

  // Import branch options from shared utility

  const getYearOptions = () => ['1st', '2nd', '3rd', '4th'];

  const getSemesterOptions = () => ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

  if (loading) {
    return <LoadingSpinner text="Loading profile..." />;
  }

  if (!profile) {
    return (
      <div className="alert alert-warning" role="alert">
        <i className="bi bi-exclamation-triangle me-2"></i>
        Profile not found. Please complete your profile.
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">My Profile</h2>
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
                      <label htmlFor="rollNumber" className="form-label">Roll Number</label>
                      <input
                        type="text"
                        className="form-control"
                        id="rollNumber"
                        name="rollNumber"
                        value={formData.rollNumber || ''}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="phone" className="form-label">Phone Number</label>
                      <input
                        type="tel"
                        className="form-control"
                        id="phone"
                        name="phone"
                        value={formData.phone || ''}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="branch" className="form-label">Branch</label>
                      <select
                        className="form-select"
                        id="branch"
                        name="branch"
                        value={formData.branch || ''}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Branch</option>
                        {getBranchOptions().map(branch => (
                          <option key={branch} value={branch}>{branch}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="year" className="form-label">Year</label>
                      <select
                        className="form-select"
                        id="year"
                        name="year"
                        value={formData.year || ''}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Year</option>
                        {getYearOptions().map(year => (
                          <option key={year} value={year}>{year} Year</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="semester" className="form-label">Semester</label>
                      <select
                        className="form-select"
                        id="semester"
                        name="semester"
                        value={formData.semester || ''}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Semester</option>
                        {getSemesterOptions().map(semester => (
                          <option key={semester} value={semester}>{semester} Semester</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="cgpa" className="form-label">CGPA</label>
                      <input
                        type="number"
                        className="form-control"
                        id="cgpa"
                        name="cgpa"
                        value={formData.cgpa || ''}
                        onChange={handleChange}
                        step="0.01"
                        min="0"
                        max="10"
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="tenthPercentage" className="form-label">10th Percentage</label>
                      <input
                        type="number"
                        className="form-control"
                        id="tenthPercentage"
                        name="tenthPercentage"
                        value={formData.tenthPercentage || ''}
                        onChange={handleChange}
                        step="0.1"
                        min="0"
                        max="100"
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="twelfthPercentage" className="form-label">12th Percentage</label>
                      <input
                        type="number"
                        className="form-control"
                        id="twelfthPercentage"
                        name="twelfthPercentage"
                        value={formData.twelfthPercentage || ''}
                        onChange={handleChange}
                        step="0.1"
                        min="0"
                        max="100"
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="backlogs" className="form-label">Backlogs</label>
                      <input
                        type="number"
                        className="form-control"
                        id="backlogs"
                        name="backlogs"
                        value={formData.backlogs || 0}
                        onChange={handleChange}
                        min="0"
                      />
                    </div>
                    
                    <div className="col-12">
                      <label htmlFor="address" className="form-label">Address</label>
                      <textarea
                        className="form-control"
                        id="address"
                        name="address"
                        value={formData.address || ''}
                        onChange={handleChange}
                        rows="3"
                      ></textarea>
                    </div>
                    
                    <div className="col-12">
                      <label htmlFor="skills" className="form-label">Skills</label>
                      <input
                        type="text"
                        className="form-control"
                        id="skills"
                        name="skills"
                        value={skillsInput}
                        onChange={handleSkillsChange}
                        placeholder="Enter skills separated by commas"
                      />
                      <small className="text-muted">Separate skills with commas (e.g., JavaScript, Python, React)</small>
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
                    <h5 className="text-primary mb-3">Personal Information</h5>
                    <table className="table table-borderless">
                      <tr>
                        <td className="text-muted">Name:</td>
                        <td className="fw-semibold">{user?.name}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Email:</td>
                        <td>{user?.email}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Roll Number:</td>
                        <td className="fw-semibold">{profile.rollNumber}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Phone:</td>
                        <td>{profile.phone || 'Not provided'}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Address:</td>
                        <td>{profile.address || 'Not provided'}</td>
                      </tr>
                    </table>
                  </div>
                  
                  <div className="col-md-6">
                    <h5 className="text-primary mb-3">Academic Information</h5>
                    <table className="table table-borderless">
                      <tr>
                        <td className="text-muted">Branch:</td>
                        <td className="fw-semibold">{profile.branch}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Year:</td>
                        <td>{profile.year}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">CGPA:</td>
                        <td>
                          <span className="badge bg-success fs-6">{profile.cgpa}</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="text-muted">Backlogs:</td>
                        <td>
                          <span className={`badge ${profile.backlogs > 0 ? 'bg-warning' : 'bg-success'}`}>
                            {profile.backlogs} backlogs
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="text-muted">Placement Status:</td>
                        <td>
                          {profile.placed ? (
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
                    </table>
                  </div>
                </div>
              )}
              
              {!editing && (
                <div className="mt-4">
                  <h5 className="text-primary mb-3">Skills</h5>
                  <div>
                    {profile.skills?.length > 0 ? (
                      profile.skills.map((skill, index) => (
                        <span key={index} className="badge bg-light text-dark me-2 mb-2">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-muted">No skills added yet</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="col-lg-4">
          <div className="card mb-4">
            <div className="card-body text-center">
              <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '120px', height: '120px'}}>
                <i className="bi bi-person display-1"></i>
              </div>
              <h4 className="mb-1">{user?.name}</h4>
              <p className="text-muted">{profile.rollNumber}</p>
              <div className="mt-3">
                <span className={`badge ${user?.status === 'approved' ? 'bg-success' : 'bg-warning'}`}>
                  {user?.status}
                </span>
              </div>
            </div>
          </div>
          
          <div className="card">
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
          
          <div className="card mt-4">
            <div className="card-body">
              <h6 className="card-title mb-3">Quick Stats</h6>
              <div className="row text-center">
                <div className="col-6">
                  <h5 className="text-primary">{profile.cgpa}</h5>
                  <small className="text-muted">CGPA</small>
                </div>
                <div className="col-6">
                  <h5 className="text-info">{profile.backlogs}</h5>
                  <small className="text-muted">Backlogs</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
