import React, { useState, useEffect } from 'react';
import { practiceAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const AdminPracticeBoard = () => {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Quantitative',
    type: 'Aptitude',
    difficulty: 'Medium',
    link: '',
    content: '',
    questions: [],
    duration: '30 minutes',
    tags: [],
    resources: []
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [categories, setCategories] = useState([]);
  const [types, setTypes] = useState([]);

  useEffect(() => {
    fetchMaterials();
    fetchCategories();
    fetchTypes();
  }, []);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const response = await practiceAPI.getAllPractice();
      console.log('Practice API Response:', response.data);
      
      if (response.data.success) {
        // Handle different response structures
        const materialsData = response.data.data?.practice || response.data.data || [];
        setMaterials(Array.isArray(materialsData) ? materialsData : []);
      }
    } catch (err) {
      setError('Failed to load practice materials');
      console.error('Practice error:', err);
      setMaterials([]); // Set to empty array on error
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await practiceAPI.getCategories();
      if (response.data.success) {
        setCategories(response.data.data);
      }
    } catch (err) {
      console.error('Categories error:', err);
    }
  };

  const fetchTypes = async () => {
    try {
      const response = await practiceAPI.getTypes();
      if (response.data.success) {
        setTypes(response.data.data);
      }
    } catch (err) {
      console.error('Types error:', err);
    }
  };

  const handleCreateMaterial = () => {
    setFormData({
      title: '',
      description: '',
      category: 'Quantitative',
      type: 'Aptitude',
      difficulty: 'Medium',
      link: '',
      content: '',
      questions: [],
      duration: '30 minutes',
      tags: [],
      resources: []
    });
    setShowCreateModal(true);
  };

  const handleEditMaterial = (material) => {
    setSelectedMaterial(material);
    setFormData({
      title: material.title,
      description: material.description,
      category: material.category,
      type: material.type,
      difficulty: material.difficulty,
      link: material.link || '',
      content: material.content,
      questions: material.questions || [],
      duration: material.duration || '30 minutes',
      tags: material.tags || [],
      resources: material.resources || []
    });
    setShowEditModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContentChange = (e) => {
    setFormData(prev => ({
      ...prev,
      content: e.target.value
    }));
  };

  const handleQuestionsChange = (e) => {
    try {
      const questions = JSON.parse(e.target.value);
      setFormData(prev => ({
        ...prev,
        questions
      }));
    } catch (err) {
      console.error('Invalid JSON format for questions');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let response;
      if (showCreateModal) {
        response = await practiceAPI.createPractice(formData);
      } else {
        response = await practiceAPI.updatePractice(selectedMaterial._id, formData);
      }
      
      if (response.data.success) {
        toast.success(`Practice material ${showCreateModal ? 'created' : 'updated'} successfully!`);
        setShowCreateModal(false);
        setShowEditModal(false);
        setSelectedMaterial(null);
        fetchMaterials();
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to save practice material';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMaterial = async (materialId) => {
    if (!window.confirm('Are you sure you want to delete this practice material? This action cannot be undone.')) {
      return;
    }

    setDeleting(materialId);
    try {
      const response = await practiceAPI.deletePractice(materialId);
      if (response.data.success) {
        toast.success('Practice material deleted successfully');
        setMaterials(prev => prev.filter(material => material._id !== materialId));
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete practice material';
      toast.error(message);
    } finally {
      setDeleting(null);
    }
  };

  const getCategoryBadge = (category) => {
    const colors = {
      'Aptitude': 'primary',
      'Technical': 'success',
      'Interview': 'warning',
      'Programming': 'info'
    };
    return `bg-${colors[category] || 'secondary'}`;
  };

  const getDifficultyBadge = (difficulty) => {
    const colors = {
      'Easy': 'success',
      'Medium': 'warning',
      'Hard': 'danger'
    };
    return `bg-${colors[difficulty] || 'secondary'}`;
  };

  const getTypeBadge = (type) => {
    const colors = {
      'MCQ': 'primary',
      'Coding': 'success',
      'Essay': 'info'
    };
    return `bg-${colors[type] || 'secondary'}`;
  };

  const getStatusBadge = (status) => {
    const colors = {
      'active': 'success',
      'inactive': 'danger'
    };
    return `bg-${colors[status] || 'secondary'}`;
  };

  if (loading) {
    return <LoadingSpinner text="Loading practice materials..." />;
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
        <h2 className="mb-0">Practice Board Management</h2>
        <button className="btn btn-primary" onClick={handleCreateMaterial}>
          <i className="bi bi-plus-circle me-2"></i>Create Material
        </button>
      </div>

      {/* Materials Grid */}
      {materials && materials.length > 0 ? (
        <div className="row">
          {materials.map((material) => (
            <div key={material._id} className="col-lg-4 col-md-6 mb-4">
              <div className={`card h-100 ${material.status === 'inactive' ? 'border-danger' : ''}`}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="card-title text-primary mb-1">{material.title}</h5>
                      <h6 className="card-subtitle mb-2 text-muted">
                        {material.description?.substring(0, 50)}...
                      </h6>
                    </div>
                    <div className="text-end">
                      <span className={`badge ${getStatusBadge(material.status)}`}>
                        {material.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <span className={`badge ${getCategoryBadge(material.category)} me-2`}>
                      {material.category}
                    </span>
                    <span className={`badge ${getDifficultyBadge(material.difficulty)} me-2`}>
                      {material.difficulty}
                    </span>
                    <span className={`badge ${getTypeBadge(material.type)}`}>
                      {material.type}
                    </span>
                  </div>
                  
                  <div className="row text-muted small mb-3">
                    <div className="col-6">
                      <i className="bi bi-question-circle me-1"></i>
                      {material.questions?.length || 0} questions
                    </div>
                    <div className="col-6">
                      <i className="bi bi-clock me-1"></i>
                      {material.timeLimit || 30} min
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <small className="text-muted d-block">Attempts:</small>
                    <strong>{material.attempts || 0}</strong>
                  </div>
                  
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-muted small">
                      Created {new Date(material.createdAt).toLocaleDateString()}
                    </div>
                    <div className="btn-group btn-group-sm">
                      <button
                        className="btn btn-outline-primary"
                        onClick={() => handleEditMaterial(material)}
                        title="Edit Material"
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-outline-danger"
                        onClick={() => handleDeleteMaterial(material._id)}
                        disabled={deleting === material._id}
                        title="Delete Material"
                      >
                        {deleting === material._id ? (
                          <span className="spinner-border spinner-border-sm"></span>
                        ) : (
                          <i className="bi bi-trash"></i>
                        )}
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
          <i className="bi bi-book display-1 text-muted"></i>
          <h4 className="mt-3 text-muted">No practice materials yet</h4>
          <p className="text-muted mb-4">Create your first practice material to help students prepare.</p>
          <button className="btn btn-primary" onClick={handleCreateMaterial}>
            <i className="bi bi-plus-circle me-2"></i>Create First Material
          </button>
        </div>
      )}

      {/* Create/Edit Material Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {showCreateModal ? 'Create Practice Material' : 'Edit Practice Material'}
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => {
                    setShowCreateModal(false);
                    setShowEditModal(false);
                    setSelectedMaterial(null);
                  }}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-12">
                      <label htmlFor="title" className="form-label">Title</label>
                      <input
                        type="text"
                        className="form-control"
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="category" className="form-label">Category</label>
                      <select
                        className="form-select"
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                      >
                        <option value="Quantitative">Quantitative</option>
                        <option value="Logical Reasoning">Logical Reasoning</option>
                        <option value="Verbal">Verbal</option>
                        <option value="Data Structures">Data Structures</option>
                        <option value="Algorithms">Algorithms</option>
                        <option value="Web Development">Web Development</option>
                        <option value="Mobile Development">Mobile Development</option>
                        <option value="Database">Database</option>
                        <option value="System Design">System Design</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="type" className="form-label">Type</label>
                      <select
                        className="form-select"
                        id="type"
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                        required
                      >
                        <option value="Aptitude">Aptitude</option>
                        <option value="Coding">Coding</option>
                        <option value="Technical">Technical</option>
                        <option value="Interview">Interview</option>
                        <option value="GD">Group Discussion</option>
                        <option value="Resume">Resume Building</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="link" className="form-label">Link *</label>
                      <input
                        type="url"
                        className="form-control"
                        id="link"
                        name="link"
                        value={formData.link}
                        onChange={handleChange}
                        placeholder="https://example.com/resource"
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="duration" className="form-label">Duration</label>
                      <input
                        type="text"
                        className="form-control"
                        id="duration"
                        name="duration"
                        value={formData.duration}
                        onChange={handleChange}
                        placeholder="30 minutes"
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="difficulty" className="form-label">Difficulty</label>
                      <select
                        className="form-select"
                        id="difficulty"
                        name="difficulty"
                        value={formData.difficulty}
                        onChange={handleChange}
                        required
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </div>
                    
                    <div className="col-12">
                      <label htmlFor="description" className="form-label">Description</label>
                      <textarea
                        className="form-control"
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="3"
                        required
                      ></textarea>
                    </div>
                    
                    <div className="col-12">
                      <label htmlFor="content" className="form-label">Content</label>
                      <textarea
                        className="form-control"
                        id="content"
                        name="content"
                        value={formData.content}
                        onChange={handleContentChange}
                        rows="4"
                        placeholder="Additional content or instructions"
                      ></textarea>
                    </div>
                    
                    <div className="col-12">
                      <label htmlFor="questions" className="form-label">Questions (JSON format)</label>
                      <textarea
                        className="form-control"
                        id="questions"
                        name="questions"
                        value={JSON.stringify(formData.questions, null, 2)}
                        onChange={handleQuestionsChange}
                        rows="6"
                        placeholder='[{"question": "What is 2+2?", "options": ["3", "4", "5"], "correctAnswer": "4"}]'
                      ></textarea>
                      <small className="text-muted">
                        Format: JSON array of question objects. For MCQ: include "question", "options" array, and "correctAnswer".
                      </small>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => {
                      setShowCreateModal(false);
                      setShowEditModal(false);
                      setSelectedMaterial(null);
                    }}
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
                        {showCreateModal ? 'Creating...' : 'Updating...'}
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check me-2"></i>
                        {showCreateModal ? 'Create Material' : 'Update Material'}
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

export default AdminPracticeBoard;
