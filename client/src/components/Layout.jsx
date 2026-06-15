import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavigationItems = () => {
    const baseItems = [
      { path: '/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' }
    ];

    switch (user?.role) {
      case 'admin':
        return [
          ...baseItems,
          { path: '/admin/users', label: 'Users', icon: 'bi-people' },
          { path: '/admin/students', label: 'Students', icon: 'bi-mortarboard' },
          { path: '/admin/companies', label: 'Companies', icon: 'bi-building' },
          { path: '/admin/jobs', label: 'Jobs', icon: 'bi-briefcase' },
          { path: '/admin/applications', label: 'Applications', icon: 'bi-file-text' },
          { path: '/admin/placement-results', label: 'Placement Results', icon: 'bi-trophy' },
          { path: '/admin/notifications', label: 'Notifications', icon: 'bi-bell' },
          { path: '/admin/practice-board', label: 'Practice Board', icon: 'bi-book' }
        ];

      case 'student':
        return [
          ...baseItems,
          { path: '/student/profile', label: 'My Profile', icon: 'bi-person' },
          { path: '/student/jobs', label: 'Available Jobs', icon: 'bi-briefcase' },
          { path: '/student/applications', label: 'My Applications', icon: 'bi-file-earmark-text' },
          { path: '/student/results', label: 'Results', icon: 'bi-trophy' },
          { path: '/student/practice', label: 'Practice', icon: 'bi-book' }
        ];

      case 'company':
        return [
          ...baseItems,
          { path: '/company/profile', label: 'Company Profile', icon: 'bi-building' },
          { path: '/company/jobs', label: 'Job Postings', icon: 'bi-briefcase' },
          { path: '/company/applicants', label: 'Applicants', icon: 'bi-people' },
          { path: '/company/placement-results', label: 'Placement Results', icon: 'bi-trophy' },
          { path: '/company/notifications', label: 'Notifications', icon: 'bi-bell' },
        ];

      case 'coordinator':
        return [
          ...baseItems,
          { path: '/coordinator/students', label: 'Students', icon: 'bi-mortarboard' },
          { path: '/coordinator/applications', label: 'Applications', icon: 'bi-file-text' },
          { path: '/coordinator/statistics', label: 'Statistics', icon: 'bi-graph-up' },
          { path: '/coordinator/companies', label: 'Companies', icon: 'bi-building' },
          { path: '/coordinator/jobs', label: 'Jobs', icon: 'bi-briefcase' },
          { path: '/coordinator/placement-results', label: 'Placement Results', icon: 'bi-trophy' },
          { path: '/coordinator/notifications', label: 'Notifications', icon: 'bi-bell' }
        ];

      default:
        return baseItems;
    }
  };

  const isActivePath = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const getRoleBadgeColor = () => {
    switch (user?.role) {
      case 'admin': return 'danger';
      case 'student': return 'success';
      case 'company': return 'primary';
      case 'coordinator': return 'warning';
      default: return 'secondary';
    }
  };

  const getStatusBadgeColor = () => {
    switch (user?.status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'danger';
      default: return 'secondary';
    }
  };

  return (
    <div className="container-fluid vh-100 p-0">
      <div className="row h-100 g-0">
        {/* Sidebar */}
        <div className={`${sidebarOpen ? 'col-md-3 col-lg-2' : 'col-auto'} sidebar d-md-block`}>
          <div className="d-flex flex-column h-100">
            {/* Logo */}
            <div className="p-3 text-white border-bottom border-white border-opacity-25">
              <h4 className="mb-0">
                <i className="bi bi-mortarboard me-2"></i>
                DAV Portal
              </h4>
            </div>

            {/* Navigation */}
            <nav className="flex-grow-1 p-3">
              <ul className="nav nav-pills flex-column">
                {getNavigationItems().map((item) => (
                  <li className="nav-item" key={item.path}>
                    <Link
                      to={item.path}
                      className={`nav-link ${isActivePath(item.path) ? 'active' : ''}`}
                    >
                      <i className={`bi ${item.icon} me-2`}></i>
                      {sidebarOpen && item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* User Info */}
            <div className="p-3 border-top border-white border-opacity-25">
              <div className="text-white">
                <div className="d-flex align-items-center">
                  <div className="flex-grow-1">
                    <small className="d-block opacity-75">Logged in as</small>
                    <div className="fw-bold">{user?.name}</div>
                    <div>
                      <span className={`badge bg-${getRoleBadgeColor()} me-1`}>
                        {user?.role}
                      </span>
                      <span className={`badge bg-${getStatusBadgeColor()}`}>
                        {user?.status}
                      </span>
                    </div>
                  </div>
                  {sidebarOpen && (
                    <button
                      className="btn btn-sm btn-outline-light ms-2"
                      onClick={handleLogout}
                      title="Logout"
                    >
                      <i className="bi bi-box-arrow-right"></i>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-md-9 col-lg-10 main-content">
          {/* Top Navbar */}
          <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm mb-4">
            <div className="container-fluid">
              <button
                className="btn btn-outline-secondary d-md-none"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <i className="bi bi-list"></i>
              </button>

              <div className="ms-auto d-flex align-items-center">
                <div className="dropdown me-3">
                  <button
                    className="btn btn-outline-secondary dropdown-toggle"
                    type="button"
                    data-bs-toggle="dropdown"
                  >
                    <i className="bi bi-bell"></i>
                    <span className="badge bg-danger ms-1">3</span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li><h6 className="dropdown-header">Notifications</h6></li>
                    <li><a className="dropdown-item" href="#">New job posted by Tech Corp</a></li>
                    <li><a className="dropdown-item" href="#">Your application was viewed</a></li>
                    <li><a className="dropdown-item" href="#">Practice material added</a></li>
                  </ul>
                </div>

                <div className="dropdown">
                  <button
                    className="btn btn-outline-primary dropdown-toggle d-flex align-items-center"
                    type="button"
                    data-bs-toggle="dropdown"
                  >
                    <i className="bi bi-person-circle me-2"></i>
                    {user?.name}
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li><h6 className="dropdown-header">Account</h6></li>
                    <li><a className="dropdown-item" href="#">
                      <i className="bi bi-person me-2"></i>Profile
                    </a></li>
                    <li><a className="dropdown-item" href="#">
                      <i className="bi bi-gear me-2"></i>Settings
                    </a></li>
                    <li><hr className="dropdown-divider" /></li>
                    <li><button className="dropdown-item" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i>Logout
                    </button></li>
                  </ul>
                </div>
              </div>
            </div>
          </nav>

          {/* Page Content */}
          <div className="fade-in">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Layout;
