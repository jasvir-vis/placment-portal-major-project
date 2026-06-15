import React, { useState, useEffect } from 'react';
import { notificationAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const AdminNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    role: '',
    isActive: ''
  });

  // Helper function to check if user can edit/delete notification
  const canEditNotification = (notification) => {
    return user?.role === 'admin' || notification.createdBy?._id === user?._id;
  };

  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'info',
    priority: 'medium',
    targetRoles: [],
    expiresAt: '',
    actionUrl: '',
    actionText: ''
  });

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, [filters, showAll]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const params = showAll ? { ...filters, all: true } : { limit: 10 };
      const response = await notificationAPI.getNotifications(params);
      
      if (response.data.success) {
        setNotifications(response.data.data.notifications);
        if (response.data.data.pagination) {
          setPagination(response.data.data.pagination);
        }
      }
    } catch (err) {
      setError('Failed to load notifications');
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await notificationAPI.getUnreadCount();
      if (response.data.success) {
        setUnreadCount(response.data.data.unreadCount);
      }
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  };

  const handleCreateNotification = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.message || formData.targetRoles.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const notificationData = {
        ...formData,
        expiresAt: formData.expiresAt || null
      };

      const response = await notificationAPI.createNotification(notificationData);
      
      if (response.data.success) {
        toast.success('Notification created successfully');
        setShowCreateModal(false);
        resetForm();
        fetchNotifications();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create notification');
    }
  };

  const handleUpdateNotification = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.message || formData.targetRoles.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const notificationData = {
        ...formData,
        expiresAt: formData.expiresAt || null
      };

      const response = await notificationAPI.updateNotification(selectedNotification._id, notificationData);
      
      if (response.data.success) {
        toast.success('Notification updated successfully');
        setShowEditModal(false);
        resetForm();
        fetchNotifications();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update notification');
    }
  };

  const handleDeleteNotification = async (id) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) {
      return;
    }

    try {
      const response = await notificationAPI.deleteNotification(id);
      
      if (response.data.success) {
        toast.success('Notification deleted successfully');
        fetchNotifications();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete notification');
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      const response = await notificationAPI.markAsRead(id);
      
      if (response.data.success) {
        fetchNotifications();
        fetchUnreadCount();
      }
    } catch (err) {
      toast.error('Failed to mark as read');
    }
  };

  const handleEditNotification = (notification) => {
    setSelectedNotification(notification);
    setFormData({
      title: notification.title,
      message: notification.message,
      type: notification.type,
      priority: notification.priority,
      targetRoles: notification.targetRoles,
      expiresAt: notification.expiresAt ? new Date(notification.expiresAt).toISOString().split('T')[0] : '',
      actionUrl: notification.actionUrl || '',
      actionText: notification.actionText || ''
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      message: '',
      type: 'info',
      priority: 'medium',
      targetRoles: [],
      expiresAt: '',
      actionUrl: '',
      actionText: ''
    });
    setSelectedNotification(null);
  };

  const handleRoleChange = (role) => {
    setFormData(prev => ({
      ...prev,
      targetRoles: prev.targetRoles.includes(role)
        ? prev.targetRoles.filter(r => r !== role)
        : [...prev.targetRoles, role]
    }));
  };

  const getTypeBadge = (type) => {
    const badges = {
      info: 'bg-info',
      warning: 'bg-warning',
      success: 'bg-success',
      error: 'bg-danger',
      announcement: 'bg-primary'
    };
    return badges[type] || 'bg-secondary';
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: 'bg-secondary',
      medium: 'bg-info',
      high: 'bg-warning',
      urgent: 'bg-danger'
    };
    return badges[priority] || 'bg-secondary';
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      page: 1
    }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  if (loading) {
    return <LoadingSpinner text="Loading notifications..." />;
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Notifications Management</h2>
        <div>
          <button 
            className="btn btn-outline-primary me-2"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? 'Show Recent' : 'Show All'}
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setShowCreateModal(true);
            }}
          >
            <i className="bi bi-plus-circle me-2"></i>Create Notification
          </button>
        </div>
      </div>

      {unreadCount > 0 && (
        <div className="alert alert-info">
          <i className="bi bi-info-circle me-2"></i>
          You have {unreadCount} unread notifications
        </div>
      )}

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row">
            <div className="col-md-3">
              <label className="form-label">Target Role</label>
              <select 
                className="form-select"
                name="role"
                value={filters.role}
                onChange={handleFilterChange}
              >
                <option value="">All Roles</option>
                <option value="student">Student</option>
                <option value="coordinator">Coordinator</option>
                <option value="company">Company</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Status</label>
              <select 
                className="form-select"
                name="isActive"
                value={filters.isActive}
                onChange={handleFilterChange}
              >
                <option value="">All Status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}

      <div className="card">
        <div className="card-body">
          {notifications.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Message</th>
                    <th>Type</th>
                    <th>Priority</th>
                    <th>Target Roles</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {notifications.map((notification) => (
                    <tr key={notification._id} className={!notification.isActive ? 'table-secondary' : ''}>
                      <td>
                        <div className="fw-semibold">{notification.title}</div>
                        {notification.expiresAt && (
                          <small className="text-muted">
                            Expires: {new Date(notification.expiresAt).toLocaleDateString()}
                          </small>
                        )}
                      </td>
                      <td>
                        <div className="text-truncate" style={{ maxWidth: '200px' }}>
                          {notification.message}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${getTypeBadge(notification.type)}`}>
                          {notification.type}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${getPriorityBadge(notification.priority)}`}>
                          {notification.priority}
                        </span>
                      </td>
                      <td>
                        {notification.targetRoles.map(role => (
                          <span key={role} className="badge bg-light text-dark me-1">
                            {role}
                          </span>
                        ))}
                      </td>
                      <td>
                        <small>{new Date(notification.createdAt).toLocaleDateString()}</small>
                        <br />
                        <small className="text-muted">
                          {new Date(notification.createdAt).toLocaleTimeString()}
                        </small>
                      </td>
                      <td>
                        <div className="btn-group">
                          {canEditNotification(notification) && (
                            <>
                              <button
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => handleEditNotification(notification)}
                                title="Edit"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => handleDeleteNotification(notification._id)}
                                title="Delete"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </>
                          )}
                          {!canEditNotification(notification) && (
                            <span className="text-muted small">
                              <i className="bi bi-lock me-1"></i>
                              Read-only
                            </span>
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
              <i className="bi bi-bell display-1 text-muted"></i>
              <h5 className="mt-3 text-muted">No notifications found</h5>
              <p className="text-muted">Create your first notification to get started.</p>
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <nav>
            <ul className="pagination">
              <li className={`page-item ${pagination.page === 1 ? 'disabled' : ''}`}>
                <button 
                  className="page-link"
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  Previous
                </button>
              </li>
              {[...Array(pagination.pages)].map((_, index) => (
                <li 
                  key={index + 1}
                  className={`page-item ${pagination.page === index + 1 ? 'active' : ''}`}
                >
                  <button 
                    className="page-link"
                    onClick={() => handlePageChange(index + 1)}
                  >
                    {index + 1}
                  </button>
                </li>
              ))}
              <li className={`page-item ${pagination.page === pagination.pages ? 'disabled' : ''}`}>
                <button 
                  className="page-link"
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      {/* Create Notification Modal */}
      {showCreateModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Create Notification</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowCreateModal(false)}
                ></button>
              </div>
              <form onSubmit={handleCreateNotification}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Message *</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      value={formData.message}
                      onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Type</label>
                      <select
                        className="form-select"
                        value={formData.type}
                        onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                      >
                        <option value="info">Info</option>
                        <option value="warning">Warning</option>
                        <option value="success">Success</option>
                        <option value="error">Error</option>
                        <option value="announcement">Announcement</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Priority</label>
                      <select
                        className="form-select"
                        value={formData.priority}
                        onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Target Roles *</label>
                    <div className="d-flex gap-3">
                      {['student', 'coordinator', 'company', 'admin'].map(role => (
                        <div key={role} className="form-check">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            id={`role-${role}`}
                            checked={formData.targetRoles.includes(role)}
                            onChange={() => handleRoleChange(role)}
                          />
                          <label className="form-check-label" htmlFor={`role-${role}`}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Expires At (Optional)</label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.expiresAt}
                      onChange={(e) => setFormData(prev => ({ ...prev, expiresAt: e.target.value }))}
                    />
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Action URL (Optional)</label>
                      <input
                        type="url"
                        className="form-control"
                        value={formData.actionUrl}
                        onChange={(e) => setFormData(prev => ({ ...prev, actionUrl: e.target.value }))}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Action Text (Optional)</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.actionText}
                        onChange={(e) => setFormData(prev => ({ ...prev, actionText: e.target.value }))}
                      />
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
                  <button type="submit" className="btn btn-primary">
                    Create Notification
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Notification Modal */}
      {showEditModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Notification</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowEditModal(false)}
                ></button>
              </div>
              <form onSubmit={handleUpdateNotification}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Message *</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      value={formData.message}
                      onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Type</label>
                      <select
                        className="form-select"
                        value={formData.type}
                        onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                      >
                        <option value="info">Info</option>
                        <option value="warning">Warning</option>
                        <option value="success">Success</option>
                        <option value="error">Error</option>
                        <option value="announcement">Announcement</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Priority</label>
                      <select
                        className="form-select"
                        value={formData.priority}
                        onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Target Roles *</label>
                    <div className="d-flex gap-3">
                      {['student', 'coordinator', 'company', 'admin'].map(role => (
                        <div key={role} className="form-check">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            id={`edit-role-${role}`}
                            checked={formData.targetRoles.includes(role)}
                            onChange={() => handleRoleChange(role)}
                          />
                          <label className="form-check-label" htmlFor={`edit-role-${role}`}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Expires At (Optional)</label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.expiresAt}
                      onChange={(e) => setFormData(prev => ({ ...prev, expiresAt: e.target.value }))}
                    />
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Action URL (Optional)</label>
                      <input
                        type="url"
                        className="form-control"
                        value={formData.actionUrl}
                        onChange={(e) => setFormData(prev => ({ ...prev, actionUrl: e.target.value }))}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Action Text (Optional)</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.actionText}
                        onChange={(e) => setFormData(prev => ({ ...prev, actionText: e.target.value }))}
                      />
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
                  <button type="submit" className="btn btn-primary">
                    Update Notification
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

export default AdminNotifications;
