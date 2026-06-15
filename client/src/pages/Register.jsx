import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student'
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    
    setLoading(true);

    const result = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role
    });
    
    if (result.success) {
      navigate('/dashboard');
    }
    
    setLoading(false);
  };

  const roleOptions = [
    { value: 'student', label: 'Student', icon: 'bi-mortarboard', color: 'success' },
    { value: 'company', label: 'Company', icon: 'bi-building', color: 'primary' },
    { value: 'coordinator', label: 'Coordinator', icon: 'bi-people', color: 'warning' }
  ];

  return (
    <div className="container-fluid vh-100">
      <div className="row h-100">
        <div className="col-lg-6 d-none d-lg-flex align-items-center justify-content-center bg-primary">
          <div className="text-center text-white">
            <h1 className="display-4 fw-bold mb-4">Join DAV Placement Portal</h1>
            <p className="lead">Start your journey to a successful career</p>
            <div className="mt-4">
              <i className="bi bi-rocket-takeoff display-1"></i>
            </div>
          </div>
        </div>
        
        <div className="col-lg-6 col-md-12 d-flex align-items-center justify-content-center">
          <div className="card shadow-lg" style={{ width: '450px' }}>
            <div className="card-body p-4">
              <div className="text-center mb-4">
                <h3 className="fw-bold">Create Account</h3>
                <p className="text-muted">Join our placement community</p>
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
                      placeholder="Enter your full name"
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
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>
                
                <div className="mb-3">
                  <label htmlFor="role" className="form-label">Register As</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-person-badge"></i>
                    </span>
                    <select
                      className="form-select"
                      id="role"
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      required
                    >
                      {roleOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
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
                      placeholder="Create a password"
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
                      placeholder="Confirm your password"
                      required
                      minLength="6"
                    />
                  </div>
                </div>
                
                <div className="mb-3 form-check">
                  <input type="checkbox" className="form-check-input" id="terms" required />
                  <label className="form-check-label" htmlFor="terms">
                    I agree to the terms and conditions
                  </label>
                </div>
                
                <button 
                  type="submit" 
                  className="btn btn-primary w-100 mb-3"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Creating Account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>
                
                <div className="text-center">
                  <small className="text-muted">
                    Already have an account? <Link to="/login" className="text-primary">Sign in</Link>
                  </small>
                </div>
              </form>
              
              <hr className="my-4" />
              
              <div className="text-center">
                <h6 className="mb-3">Quick Registration</h6>
                <div className="row g-2">
                  {roleOptions.map(option => (
                    <div key={option.value} className="col-4">
                      <button 
                        type="button"
                        className={`btn btn-outline-${option.color} btn-sm w-100`}
                        onClick={() => setFormData({
                          ...formData,
                          role: option.value,
                          name: `Demo ${option.label}`,
                          email: `${option.value}@demo.com`,
                          password: 'demo123',
                          confirmPassword: 'demo123'
                        })}
                      >
                        <i className={`bi ${option.icon} me-1`}></i>
                        {option.label}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
