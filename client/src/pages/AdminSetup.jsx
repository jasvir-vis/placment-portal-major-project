import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI } from '../services/api';
import { toast } from 'react-toastify';

const AdminSetup = () => {
  const [adminExists, setAdminExists] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    try {
      const response = await adminAPI.checkAdminExists();
      if (response.data.success) {
        setAdminExists(response.data.data.adminExists);
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    
    setRegistering(true);

    try {
      const response = await adminAPI.registerFirstAdmin({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      
      if (response.data.success) {
        const { token, user } = response.data.data;
        
        // Store token and user info
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        toast.success('Admin account created successfully!');
        
        // Redirect to admin dashboard
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
    } finally {
      setRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="container-fluid vh-100 d-flex align-items-center justify-content-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (adminExists) {
    return (
      <div className="container-fluid vh-100">
        <div className="row h-100">
          <div className="col-lg-6 d-none d-lg-flex align-items-center justify-content-center bg-primary">
            <div className="text-center text-white">
              <h1 className="display-4 fw-bold mb-4">DAV Placement Portal</h1>
              <p className="lead">Admin account already exists</p>
              <div className="mt-4">
                <i className="bi bi-shield-check display-1"></i>
              </div>
            </div>
          </div>
          
          <div className="col-lg-6 col-md-12 d-flex align-items-center justify-content-center">
            <div className="card shadow-lg" style={{ width: '400px' }}>
              <div className="card-body p-4">
                <div className="text-center mb-4">
                  <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '80px', height: '80px'}}>
                    <i className="bi bi-shield-check display-4"></i>
                  </div>
                  <h3 className="fw-bold">System Configured</h3>
                  <p className="text-muted">Admin account already exists</p>
                </div>
                
                <div className="alert alert-info" role="alert">
                  <i className="bi bi-info-circle me-2"></i>
                  The system has already been configured with an admin account. Please use the regular login page.
                </div>
                
                <div className="d-grid">
                  <Link to="/login" className="btn btn-primary">
                    <i className="bi bi-box-arrow-in-right me-2"></i>
                    Go to Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid vh-100">
      <div className="row h-100">
        <div className="col-lg-6 d-none d-lg-flex align-items-center justify-content-center bg-primary">
          <div className="text-center text-white">
            <h1 className="display-4 fw-bold mb-4">Admin Setup</h1>
            <p className="lead">Create the first administrator account</p>
            <div className="mt-4">
              <i className="bi bi-person-badge display-1"></i>
            </div>
          </div>
        </div>
        
        <div className="col-lg-6 col-md-12 d-flex align-items-center justify-content-center">
          <div className="card shadow-lg" style={{ width: '450px' }}>
            <div className="card-body p-4">
              <div className="text-center mb-4">
                <div className="rounded-circle bg-warning text-white d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '80px', height: '80px'}}>
                  <i className="bi bi-person-plus display-4"></i>
                </div>
                <h3 className="fw-bold">Create Admin Account</h3>
                <p className="text-muted">Set up the first administrator</p>
              </div>
              
              <div className="alert alert-warning" role="alert">
                <i className="bi bi-exclamation-triangle me-2"></i>
                <strong>One-time setup:</strong> This will create the first admin account for the system.
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">Full Name</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-person"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter admin name"
                      required
                    />
                  </div>
                </div>
                
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-envelope"></i>
                    </span>
                    <input
                      type="email"
                      className="form-control"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter admin email"
                      required
                    />
                  </div>
                </div>
                
                <div className="mb-3">
                  <label htmlFor="password" className="form-label">Password</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-lock"></i>
                    </span>
                    <input
                      type="password"
                      className="form-control"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create admin password"
                      required
                      minLength="6"
                    />
                  </div>
                  <small className="text-muted">Password must be at least 6 characters</small>
                </div>
                
                <div className="mb-3">
                  <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-lock-fill"></i>
                    </span>
                    <input
                      type="password"
                      className="form-control"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm password"
                      required
                      minLength="6"
                    />
                  </div>
                </div>
                
                <button 
                  type="submit" 
                  className="btn btn-primary w-100 mb-3"
                  disabled={registering}
                >
                  {registering ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Creating Admin Account...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-person-plus me-2"></i>
                      Create Admin Account
                    </>
                  )}
                </button>
                
                <div className="text-center">
                  <small className="text-muted">
                    Already have an admin account? <Link to="/login" className="text-primary">Sign in</Link>
                  </small>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSetup;
