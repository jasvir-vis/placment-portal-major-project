import React, { useState, useEffect } from 'react';
import { practiceAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const PublicPracticeBoard = () => {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    category: '',
    type: '',
    difficulty: '',
    page: 1,
    limit: 12
  });
  const [pagination, setPagination] = useState(null);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMaterials();
  }, [filters]);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const response = await practiceAPI.getAllPractice(filters);
      if (response.data.success) {
        setMaterials(response.data.data.materials);
        setPagination(response.data.data.pagination);
      }
    } catch (err) {
      setError('Failed to load practice materials');
      console.error('Practice error:', err);
    } finally {
      setLoading(false);
    }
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

  const handleStartPractice = (material) => {
    setSelectedMaterial(material);
    setShowQuiz(true);
    setQuizAnswers({});
  };

  const handleAnswerChange = (questionId, answer) => {
    setQuizAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleSubmitQuiz = async () => {
    if (selectedMaterial.questions?.some(q => !quizAnswers[q._id])) {
      toast.error('Please answer all questions before submitting');
      return;
    }

    setSubmitting(true);

    try {
      const score = calculateScore();
      toast.success(`Practice completed! Your score: ${score}%`);
      setShowQuiz(false);
      setSelectedMaterial(null);
      setQuizAnswers({});
      fetchMaterials(); // Refresh to update completion status
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to submit practice';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const calculateScore = () => {
    if (!selectedMaterial.questions) return 0;
    
    let correct = 0;
    selectedMaterial.questions.forEach(question => {
      if (quizAnswers[question._id] === question.correctAnswer) {
        correct++;
      }
    });
    
    return Math.round((correct / selectedMaterial.questions.length) * 100);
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

  if (showQuiz && selectedMaterial) {
    return (
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="mb-0">{selectedMaterial.title}</h2>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowQuiz(false)}
          >
            <i className="bi bi-arrow-left me-2"></i>Back to Materials
          </button>
        </div>

        <div className="row">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title mb-4">Practice Questions</h5>
                
                {selectedMaterial.questions?.map((question, index) => (
                  <div key={question._id} className="mb-4 p-3 border rounded">
                    <h6 className="mb-3">
                      Question {index + 1}: {question.question}
                    </h6>
                    
                    {question.type === 'MCQ' && (
                      <div>
                        {question.options.map((option, optIndex) => (
                          <div key={optIndex} className="form-check mb-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name={`question-${question._id}`}
                              id={`option-${optIndex}`}
                              value={option}
                              onChange={() => handleAnswerChange(question._id, option)}
                              checked={quizAnswers[question._id] === option}
                            />
                            <label 
                              className="form-check-label" 
                              htmlFor={`option-${optIndex}`}
                            >
                              {option}
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {question.type === 'Coding' && (
                      <div>
                        <textarea
                          className="form-control"
                          rows="4"
                          placeholder="Write your solution here..."
                          value={quizAnswers[question._id] || ''}
                          onChange={(e) => handleAnswerChange(question._id, e.target.value)}
                        ></textarea>
                      </div>
                    )}
                  </div>
                ))}
                
                <div className="d-flex justify-content-between mt-4">
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setShowQuiz(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn btn-primary"
                    onClick={handleSubmitQuiz}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>Submit Practice
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-lg-4">
            <div className="card">
              <div className="card-body">
                <h6 className="card-title mb-3">Practice Info</h6>
                <div className="mb-3">
                  <small className="text-muted">Category:</small>
                  <div>
                    <span className={`badge ${getCategoryBadge(selectedMaterial.category)}`}>
                      {selectedMaterial.category}
                    </span>
                  </div>
                </div>
                <div className="mb-3">
                  <small className="text-muted">Difficulty:</small>
                  <div>
                    <span className={`badge ${getDifficultyBadge(selectedMaterial.difficulty)}`}>
                      {selectedMaterial.difficulty}
                    </span>
                  </div>
                </div>
                <div className="mb-3">
                  <small className="text-muted">Type:</small>
                  <div>
                    <span className={`badge ${getTypeBadge(selectedMaterial.type)}`}>
                      {selectedMaterial.type}
                    </span>
                  </div>
                </div>
                <div className="mb-3">
                  <small className="text-muted">Questions:</small>
                  <div className="fw-semibold">{selectedMaterial.questions?.length || 0}</div>
                </div>
                <div className="mb-3">
                  <small className="text-muted">Time Limit:</small>
                  <div className="fw-semibold">{selectedMaterial.timeLimit || 30} min</div>
                </div>
                
                <div className="alert alert-info" role="alert">
                  <i className="bi bi-info-circle me-2"></i>
                  <strong>Tip:</strong> Read each question carefully and choose the best answer. You can only submit once.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Practice Board</h2>
        <div className="text-muted">
          <i className="bi bi-book me-2"></i>
          {pagination?.total || 0} materials available
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <label htmlFor="category" className="form-label">Category</label>
              <select
                className="form-select"
                id="category"
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
              >
                <option value="">All Categories</option>
                <option value="Aptitude">Aptitude</option>
                <option value="Technical">Technical</option>
                <option value="Interview">Interview</option>
                <option value="Programming">Programming</option>
              </select>
            </div>
            
            <div className="col-md-3">
              <label htmlFor="type" className="form-label">Type</label>
              <select
                className="form-select"
                id="type"
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
              >
                <option value="">All Types</option>
                <option value="MCQ">Multiple Choice</option>
                <option value="Coding">Coding</option>
                <option value="Essay">Essay</option>
              </select>
            </div>
            
            <div className="col-md-3">
              <label htmlFor="difficulty" className="form-label">Difficulty</label>
              <select
                className="form-select"
                id="difficulty"
                name="difficulty"
                value={filters.difficulty}
                onChange={handleFilterChange}
              >
                <option value="">All Levels</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            
            <div className="col-md-3 d-flex align-items-end">
              <button 
                className="btn btn-outline-secondary me-2"
                onClick={() => setFilters({ category: '', type: '', difficulty: '', page: 1, limit: 12 })}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>Reset
              </button>
              <button className="btn btn-primary" onClick={fetchMaterials}>
                <i className="bi bi-search me-2"></i>Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Materials Grid */}
      {materials.length > 0 ? (
        <div className="row">
          {materials.map((material) => (
            <div key={material._id} className="col-lg-4 col-md-6 mb-4">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h5 className="card-title text-primary mb-1">{material.title}</h5>
                    <div className="text-end">
                      <span className={`badge ${getStatusBadge(material.status)}`}>
                        {material.status}
                      </span>
                    </div>
                  </div>
                  
                  <p className="card-text text-muted small mb-3">
                    {material.description?.substring(0, 100)}...
                  </p>
                  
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
                  
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-muted small">
                      {material.attempts || 0} attempts
                    </div>
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={() => handleStartPractice(material)}
                    >
                      <i className="bi bi-play-circle me-1"></i>Start Practice
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5">
          <i className="bi bi-book display-1 text-muted"></i>
          <h4 className="mt-3 text-muted">No practice materials found</h4>
          <p className="text-muted">Try adjusting your filters or check back later for new materials.</p>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <nav>
            <ul className="pagination">
              <li className={`page-item ${pagination.page === 1 ? 'disabled' : ''}`}>
                <button 
                  className="page-link" 
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                >
                  Previous
                </button>
              </li>
              
              {[...Array(pagination.pages)].map((_, index) => (
                <li key={index} className={`page-item ${pagination.page === index + 1 ? 'active' : ''}`}>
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
                  disabled={pagination.page === pagination.pages}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
};

const getStatusBadge = (status) => {
  const colors = {
    'active': 'success',
    'inactive': 'danger'
  };
  return `bg-${colors[status] || 'secondary'}`;
};

export default PublicPracticeBoard;
