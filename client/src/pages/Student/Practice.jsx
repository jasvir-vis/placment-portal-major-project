import React, { useState, useEffect } from 'react';
import { studentAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const StudentPractice = () => {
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
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState({});

  useEffect(() => {
    fetchMaterials();
  }, [filters]);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      console.log('=== PRACTICE MATERIALS FETCH DEBUG ===');
      console.log('Fetching student practice materials...');
      console.log('Current filters:', filters);
      
      // Check if user is authenticated
      const token = localStorage.getItem('token');
      console.log('Token exists:', !!token);
      console.log('Token length:', token?.length || 0);
      
      // Check if API function exists
      console.log('studentAPI.getPractice function:', typeof studentAPI.getPractice);
      
      const response = await studentAPI.getPractice(filters);
      console.log('Student practice API response:', response);
      console.log('Response status:', response.status);
      console.log('Response data:', response.data);
      
      if (response.data && response.data.success) {
        console.log('Student practice data:', response.data.data);
        const practiceMaterials = response.data.data.practice || response.data.data || [];
        console.log('Practice materials found:', practiceMaterials.length);
        console.log('Practice materials type:', typeof practiceMaterials);
        console.log('Practice materials:', practiceMaterials);
        
        // Get current student profile to check completion status
        const token = localStorage.getItem('token');
        let currentStudentId = null;
        if (token) {
          try {
            // We need to get the StudentProfile ID, not User ID
            // For now, we'll use the User ID and compare with populated data
            const tokenPayload = JSON.parse(atob(token.split('.')[1]));
            currentStudentId = tokenPayload.id;
            console.log('Current User ID from token:', currentStudentId);
          } catch (e) {
            console.error('Error parsing token:', e);
          }
        }
        
        // Mark materials as completed if student has completed them
        const materialsWithStatus = practiceMaterials.map(material => {
          let isCompleted = false;
          let userCompletion = null;
          let attempts = 0;
          
          // Calculate total attempts
          if (material.completedBy && material.completedBy.length > 0) {
            attempts = material.completedBy.length;
            
            // Check if any completion matches current user
            const userCompletions = material.completedBy.filter(completion => {
              // Check if the populated studentId.userId matches current user ID
              return completion.studentId?.userId?.toString() === currentStudentId ||
                     completion.studentId?.toString() === currentStudentId;
            });
            
            if (userCompletions.length > 0) {
              isCompleted = true;
              // Get the latest completion
              userCompletion = userCompletions[userCompletions.length - 1];
            }
          }
          
          console.log(`Material ${material.title}:`, {
            attempts,
            isCompleted,
            userCompletion: userCompletion?.score
          });
          
          return {
            ...material,
            completed: isCompleted,
            attempts: attempts,
            userScore: userCompletion?.score || 0,
            userCorrectAnswers: userCompletion?.correctAnswers || 0,
            userTotalQuestions: userCompletion?.totalQuestions || 0
          };
        });
        
        console.log('Materials with completion status:', materialsWithStatus);
        
        // Check if materials is an array
        if (Array.isArray(materialsWithStatus)) {
          setMaterials(materialsWithStatus);
          console.log('Materials set successfully with completion status');
        } else {
          console.warn('Practice materials is not an array:', materialsWithStatus);
          setMaterials([]);
        }
        
        setPagination(response.data.data.pagination || null);
      } else {
        console.error('Practice fetch failed:', response.data?.message || 'Unknown error');
        setError(response.data?.message || 'Failed to load practice materials');
      }
    } catch (err) {
      setError('Failed to load practice materials');
      console.error('Practice error:', err);
      console.error('Error response:', err.response?.data);
      console.error('Error status:', err.response?.status);
      console.error('Error message:', err.message);
      
      // Check if it's an authentication error
      if (err.response?.status === 401) {
        setError('Authentication error. Please log in again.');
      } else if (err.response?.status === 403) {
        setError('Access denied. Please check your permissions.');
      } else {
        setError('Failed to load practice materials');
      }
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
    setCurrentQuestionIndex(0);
    setShowResults(false);
    setScore(0);
    setAnsweredQuestions({});
  };

  const handleAnswerChange = (questionId, answer) => {
    setQuizAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNextQuestion = () => {
    const currentQuestion = selectedMaterial.questions[currentQuestionIndex];
    const isCorrect = quizAnswers[currentQuestion._id] === currentQuestion.correctAnswer;
    
    // Update answered questions with correctness
    setAnsweredQuestions(prev => ({
      ...prev,
      [currentQuestion._id]: {
        answer: quizAnswers[currentQuestion._id],
        correct: isCorrect
      }
    }));

    // Update score if correct
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    
    console.log('Question answered:', currentQuestion._id, 'Correct:', isCorrect, 'New score:', isCorrect ? score + 1 : score);

    // Move to next question or show results
    if (currentQuestionIndex < selectedMaterial.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      console.log('=== SHOWING RESULTS ===');
      console.log('Setting showResults to true');
      console.log('Setting showQuiz to false');
      setShowResults(true);
      setShowQuiz(false);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0);
    setShowResults(false);
    setShowQuiz(true);
    setScore(0);
    setQuizAnswers({});
    setAnsweredQuestions({});
  };

  const handleSubmitQuiz = async () => {
    if (selectedMaterial.questions?.some(q => !quizAnswers[q._id])) {
      toast.error('Please answer all questions before submitting');
      return;
    }

    setSubmitting(true);

    try {
      // Calculate actual correct answers
      const correctAnswers = Object.values(answeredQuestions).filter(q => q.correct).length;
      const percentageScore = Math.round((correctAnswers / selectedMaterial.questions.length) * 100);
      
      // Prepare detailed answers for database storage
      const detailedAnswers = selectedMaterial.questions.map(question => {
        const answerInfo = answeredQuestions[question._id];
        return {
          questionId: question._id,
          questionText: question.question,
          studentAnswer: answerInfo?.answer || '',
          correctAnswer: question.correctAnswer,
          isCorrect: answerInfo?.correct || false
        };
      });
      
      console.log('=== SUBMITTING QUIZ DATA ===');
      console.log('Correct answers:', correctAnswers);
      console.log('Percentage:', percentageScore);
      console.log('Total questions:', selectedMaterial.questions.length);
      console.log('Detailed answers count:', detailedAnswers.length);
      console.log('Sample detailed answer:', detailedAnswers[0]);
      console.log('Practice ID:', selectedMaterial._id);
      
      const submissionData = { 
        score: percentageScore,
        answers: detailedAnswers,
        correctAnswers: correctAnswers,
        totalQuestions: selectedMaterial.questions.length
      };
      
      console.log('Submission data:', submissionData);
      
      // Validate the data before sending
      if (!submissionData.score && submissionData.score !== 0) {
        console.error('Score is missing');
        toast.error('Score calculation error');
        return;
      }
      
      if (!submissionData.answers || submissionData.answers.length === 0) {
        console.error('No answers to submit');
        toast.error('No answers to submit');
        return;
      }
      
      if (!selectedMaterial._id) {
        console.error('Practice ID is missing');
        toast.error('Practice ID is missing');
        return;
      }
      
      const response = await studentAPI.completePractice(selectedMaterial._id, submissionData);
      
      if (response.data.success) {
        console.log('=== SAVE SUCCESSFUL ===');
        console.log('Response data:', response.data);
        toast.success(`Practice completed! Your score: ${percentageScore}%`);
        // Don't close the quiz immediately - let user see results first
        // Results are already showing since showResults is true
        // The user can close manually when done
        fetchMaterials(); // Refresh to update completion status
      } else {
        console.log('=== SAVE FAILED ===');
        console.log('Response:', response);
        toast.error(response.data?.message || 'Failed to save practice results');
      }
    } catch (err) {
      console.log('=== SAVE ERROR ===');
      console.log('Error:', err);
      console.log('Error response:', err.response);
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
    
    console.log('calculateScore - Correct answers:', correct, 'Total questions:', selectedMaterial.questions.length);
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
    console.log('Practice page: Loading state');
    return <LoadingSpinner text="Loading practice materials..." />;
  }

  if (error) {
    console.log('Practice page: Error state -', error);
    return (
      <div className="alert alert-danger" role="alert">
        <i className="bi bi-exclamation-triangle me-2"></i>
        {error}
      </div>
    );
  }

  console.log('Practice page: Materials count -', materials.length);
  console.log('Practice page: Show quiz state -', showQuiz);
  console.log('Practice page: Show results state -', showResults);
  console.log('Practice page: Selected material -', selectedMaterial);

  // Show results if quiz is completed (highest priority)
  if (showResults && selectedMaterial) {
    console.log('=== SHOWING RESULTS VIEW ===');
    console.log('Score state:', score);
    console.log('Total questions:', selectedMaterial.questions.length);
    console.log('Answered questions:', Object.keys(answeredQuestions).length);
    console.log('Answered questions object:', answeredQuestions);
    
    // Calculate actual score from answered questions
    const actualScore = Object.values(answeredQuestions).filter(q => q.correct).length;
    console.log('Actual correct answers:', actualScore);
    
    const percentageScore = Math.round((actualScore / selectedMaterial.questions.length) * 100);
    console.log('Calculated percentage:', percentageScore);
    
    return (
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="mb-0">Quiz Results</h2>
          <button 
            className="btn btn-secondary"
            onClick={() => {
              setShowQuiz(false);
              setShowResults(false);
              setSelectedMaterial(null);
              setQuizAnswers({});
              setAnsweredQuestions({});
              setScore(0);
            }}
          >
            <i className="bi bi-arrow-left me-2"></i>Back to Materials
          </button>
        </div>

        <div className="row">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-body text-center">
                <div className="mb-4">
                  <h3 className="text-primary mb-3">
                    {percentageScore >= 70 ? '🎉 Excellent!' : percentageScore >= 50 ? '👍 Good Job!' : '📚 Keep Practicing!'}
                  </h3>
                  <div className="display-4 mb-3">
                    <span className={`badge ${percentageScore >= 70 ? 'bg-success' : percentageScore >= 50 ? 'bg-warning' : 'bg-danger'} p-3`}>
                      {percentageScore}%
                    </span>
                  </div>
                  <p className="lead">
                    You scored {actualScore} out of {selectedMaterial.questions.length} questions correctly
                  </p>
                </div>

                {/* Question Review */}
                <div className="text-start">
                  <h5 className="mb-3">Question Review:</h5>
                  {selectedMaterial.questions.map((question, index) => {
                    const answerInfo = answeredQuestions[question._id];
                    return (
                      <div key={question._id} className="mb-3 p-3 border rounded">
                        <div className="d-flex justify-content-between align-items-start">
                          <div className="flex-grow-1">
                            <h6 className="mb-2">
                              <span className="badge bg-secondary me-2">{index + 1}</span>
                              {question.question}
                            </h6>
                            <div className="mb-2">
                              <small className="text-muted">Your answer: </small>
                              <span className={`fw-bold ${answerInfo?.correct ? 'text-success' : 'text-danger'}`}>
                                {answerInfo?.answer || 'Not answered'}
                              </span>
                              {!answerInfo?.correct && answerInfo && (
                                <>
                                  <span className="text-muted"> | </span>
                                  <small className="text-muted">Correct: </small>
                                  <span className="fw-bold text-success">{question.correctAnswer}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <div>
                            {answerInfo?.correct ? (
                              <i className="bi bi-check-circle-fill text-success"></i>
                            ) : (
                              <i className="bi bi-x-circle-fill text-danger"></i>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="d-flex justify-content-center gap-3 mt-4">
                  <button 
                    className="btn btn-primary"
                    onClick={handleRestartQuiz}
                  >
                    <i className="bi bi-arrow-repeat me-2"></i>Retake Quiz
                  </button>
                  <button 
                    className="btn btn-success"
                    onClick={handleSubmitQuiz}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>Save Results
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
                <h6 className="card-title mb-3">Performance Summary</h6>
                <div className="mb-3">
                  <small className="text-muted">Total Score:</small>
                  <div className="fw-semibold text-primary">{actualScore}/{selectedMaterial.questions.length}</div>
                </div>
                <div className="mb-3">
                  <small className="text-muted">Percentage:</small>
                  <div className="fw-semibold">{percentageScore}%</div>
                </div>
                <div className="mb-3">
                  <small className="text-muted">Correct Answers:</small>
                  <div className="fw-semibold text-success">{actualScore}</div>
                </div>
                <div className="mb-3">
                  <small className="text-muted">Incorrect Answers:</small>
                  <div className="fw-semibold text-danger">{selectedMaterial.questions.length - actualScore}</div>
                </div>
                <div className="mb-3">
                  <small className="text-muted">Difficulty:</small>
                  <div>
                    <span className={`badge ${getDifficultyBadge(selectedMaterial.difficulty)}`}>
                      {selectedMaterial.difficulty}
                    </span>
                  </div>
                </div>
                
                <div className="alert alert-info mt-3">
                  <small>
                    <i className="bi bi-info-circle me-1"></i>
                    Your results have been saved to your practice history.
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show quiz if active 
  if (showQuiz && selectedMaterial) {
    const currentQuestion = selectedMaterial.questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === selectedMaterial.questions.length - 1;
    const hasAnswered = quizAnswers[currentQuestion._id];
    const answeredInfo = answeredQuestions[currentQuestion._id];

    // Debug question data
    console.log('=== QUIZ DEBUG ===');
    console.log('Current question index:', currentQuestionIndex);
    console.log('Current question:', currentQuestion);
    console.log('Question type:', currentQuestion.type);
    console.log('Question options:', currentQuestion.options);
    console.log('Options array length:', currentQuestion.options?.length || 0);
    console.log('Has answered:', hasAnswered);
    console.log('Answered info:', answeredInfo);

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

        {/* Progress Bar */}
        <div className="card mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted">Question {currentQuestionIndex + 1} of {selectedMaterial.questions.length}</span>
              <span className="text-muted">Score: {score}/{selectedMaterial.questions.length}</span>
            </div>
            <div className="progress" style={{ height: '8px' }}>
              <div 
                className="progress-bar bg-primary" 
                style={{ width: `${((currentQuestionIndex + 1) / selectedMaterial.questions.length) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-body">
                {/* Question */}
                <div className="mb-4">
                  <h5 className="text-primary mb-3">Question {currentQuestionIndex + 1}</h5>
                  <div className="mb-4 p-3 border rounded bg-light">
                    <h6 className="mb-0">{currentQuestion.question}</h6>
                  </div>
                </div>

                {/* Answer Options */}
                <div className="mb-4">
                  <h6 className="mb-3">Choose your answer:</h6>
                  {console.log('Rendering options for question:', currentQuestion._id)}
                  {console.log('Question has options:', Array.isArray(currentQuestion.options))}
                  {console.log('Question type:', currentQuestion.type || 'Not defined, treating as MCQ')}
                  
                  {/* Treat all questions with options as MCQ by default */}
                  {Array.isArray(currentQuestion.options) && currentQuestion.options.length > 0 ? (
                    <div>
                      {console.log('Rendering MCQ options for question:', currentQuestion._id)}
                      {currentQuestion.options.map((option, optIndex) => (
                        <div key={optIndex} className="form-check mb-3 p-3 border rounded">
                          <input
                            className="form-check-input"
                            type="radio"
                            name={`question-${currentQuestion._id}`}
                            id={`option-${optIndex}`}
                            value={option}
                            onChange={() => handleAnswerChange(currentQuestion._id, option)}
                            checked={quizAnswers[currentQuestion._id] === option}
                            disabled={answeredInfo !== undefined}
                          />
                          <label 
                            className={`form-check-label ${answeredInfo?.answer === option ? (answeredInfo.correct ? 'text-success fw-bold' : 'text-danger fw-bold') : ''}`}
                            htmlFor={`option-${optIndex}`}
                          >
                            {option}
                            {answeredInfo?.answer === option && (
                              <span className="ms-2">
                                {answeredInfo.correct ? (
                                  <i className="bi bi-check-circle-fill text-success"></i>
                                ) : (
                                  <i className="bi bi-x-circle-fill text-danger"></i>
                                )}
                              </span>
                            )}
                          </label>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="alert alert-warning">
                      <i className="bi bi-exclamation-triangle me-2"></i>
                      No options available for this question. 
                      <div className="mt-2">
                        <small className="text-muted">
                          Options data: {JSON.stringify(currentQuestion.options)}
                        </small>
                      </div>
                    </div>
                  )}

                  {/* Handle coding questions if they exist */}
                  {currentQuestion.type === 'Coding' && (
                    <div>
                      <textarea
                        className="form-control"
                        rows="4"
                        placeholder="Write your solution here..."
                        value={quizAnswers[currentQuestion._id] || ''}
                        onChange={(e) => handleAnswerChange(currentQuestion._id, e.target.value)}
                        disabled={answeredInfo !== undefined}
                      ></textarea>
                    </div>
                  )}
                </div>

                {/* Show correct answer if answered */}
                {answeredInfo && (
                  <div className={`alert ${answeredInfo.correct ? 'alert-success' : 'alert-danger'} mb-4`}>
                    <div className="d-flex align-items-center">
                      <i className={`bi ${answeredInfo.correct ? 'bi-check-circle' : 'bi-x-circle'} me-2`}></i>
                      <div>
                        <strong>{answeredInfo.correct ? 'Correct!' : 'Incorrect!'}</strong>
                        <div className="small mt-1">
                          Correct answer: <strong>{currentQuestion.correctAnswer}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="d-flex justify-content-between">
                  <button 
                    className="btn btn-outline-secondary"
                    onClick={handlePreviousQuestion}
                    disabled={currentQuestionIndex === 0}
                  >
                    <i className="bi bi-arrow-left me-2"></i>Previous
                  </button>
                  
                  {!answeredInfo ? (
                    <button 
                      className="btn btn-primary"
                      onClick={handleNextQuestion}
                      disabled={!hasAnswered}
                    >
                      {isLastQuestion ? (
                        <>
                          <i className="bi bi-flag-checkered me-2"></i>Finish Quiz
                        </>
                      ) : (
                        <>
                          <i className="bi bi-arrow-right me-2"></i>Next
                        </>
                      )}
                    </button>
                  ) : (
                    <button 
                      className="btn btn-primary"
                      onClick={handleNextQuestion}
                    >
                      {isLastQuestion ? (
                        <>
                          <i className="bi bi-flag-checkered me-2"></i>See Results
                        </>
                      ) : (
                        <>
                          <i className="bi bi-arrow-right me-2"></i>Next Question
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-lg-4">
            <div className="card">
              <div className="card-body">
                <h6 className="card-title mb-3">Quiz Info</h6>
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
                  <small className="text-muted">Current Score:</small>
                  <div className="fw-semibold text-primary">{score}/{selectedMaterial.questions.length}</div>
                </div>
                <div className="mb-3">
                  <small className="text-muted">Questions Answered:</small>
                  <div className="fw-semibold">{Object.keys(answeredQuestions).length}/{selectedMaterial.questions.length}</div>
                </div>
                <div className="mb-3">
                  <small className="text-muted">Time Limit:</small>
                  <div className="fw-semibold">{selectedMaterial.duration || 'No limit'}</div>
                </div>
                
                {/* Question Navigation */}
                <div className="mb-3">
                  <small className="text-muted">Quick Navigation:</small>
                  <div className="d-flex flex-wrap gap-1 mt-2">
                    {selectedMaterial.questions.map((_, index) => (
                      <button
                        key={index}
                        className={`btn btn-sm ${index === currentQuestionIndex ? 'btn-primary' : answeredQuestions[selectedMaterial.questions[index]._id] ? (answeredQuestions[selectedMaterial.questions[index]._id].correct ? 'btn-success' : 'btn-danger') : 'btn-outline-secondary'}`}
                        onClick={() => setCurrentQuestionIndex(index)}
                        disabled={answeredInfo !== undefined && index !== currentQuestionIndex}
                      >
                        {index + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  
  // Show empty state if no materials
  if (materials.length === 0) {
    return (
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="mb-0">Practice Materials</h2>
          <div className="text-muted">
            <i className="bi bi-book me-2"></i>
            0 materials available
          </div>
        </div>
        
        <div className="card">
          <div className="card-body text-center">
            <i className="bi bi-book display-1 mb-4 text-primary"></i>
            <h2 className="mb-3">No Practice Materials Available</h2>
            <p className="lead mb-4">
              Practice materials will be added soon by the administration. 
              These include aptitude tests, coding challenges, and interview preparation materials.
            </p>
            
            {/* Debug information */}
            <div className="alert alert-info text-start">
              <h6>Debug Information:</h6>
              <p className="mb-1"><strong>Loading:</strong> {loading ? 'Yes' : 'No'}</p>
              <p className="mb-1"><strong>Error:</strong> {error || 'None'}</p>
              <p className="mb-1"><strong>Materials Count:</strong> {materials.length}</p>
              <p className="mb-0"><strong>Component Status:</strong> Practice component is rendering correctly</p>
            </div>
            
            <div className="mt-4">
              <h5>What to expect:</h5>
              <div className="row text-start">
                <div className="col-md-4">
                  <div className="p-3">
                    <i className="bi bi-calculator text-primary me-2"></i>
                    <strong>Aptitude Tests</strong>
                    <p className="text-muted small">Quantitative and reasoning practice</p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3">
                    <i className="bi bi-code-slash text-primary me-2"></i>
                    <strong>Coding Challenges</strong>
                    <p className="text-muted small">Programming problems and solutions</p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3">
                    <i className="bi bi-chat-dots text-primary me-2"></i>
                    <strong>Interview Prep</strong>
                    <p className="text-muted small">Common interview questions</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-3">
              <button 
                className="btn btn-outline-primary"
                onClick={() => {
                  console.log('Manual refresh triggered');
                  fetchMaterials();
                }}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>Refresh Materials
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Practice Materials</h2>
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
          {console.log('Rendering materials grid with', materials.length, 'materials')}
          {materials.map((material) => {
            console.log('Rendering material:', material.title, 'with duration:', material.duration);
            return (
              <div key={material._id} className="col-lg-4 col-md-6 mb-4">
                <div className={`card h-100 ${material.completed ? 'border-success' : ''}`}>
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <h5 className="card-title text-primary">{material.title}</h5>
                      {material.completed && (
                        <span className="badge bg-success">
                          <i className="bi bi-check-circle me-1"></i>Completed
                        </span>
                      )}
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
                      <div className="col-4">
                        <i className="bi bi-question-circle me-1"></i>
                        {material.questions?.length || 0} questions
                      </div>
                      <div className="col-4">
                        <i className="bi bi-clock me-1"></i>
                        {material.duration || material.timeLimit || 'No limit'}
                      </div>
                      <div className="col-4">
                        <i className="bi bi-hash me-1"></i>
                        {material.attempts || 0} attempts
                      </div>
                    </div>
                    
                    {material.completed && (
                      <div className="alert alert-success py-2 mb-2">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <small className="fw-semibold">
                              <i className="bi bi-check-circle me-1"></i>
                              Completed: {material.userScore}%
                            </small>
                            <div className="text-muted small">
                              {material.userCorrectAnswers}/{material.userTotalQuestions} correct
                            </div>
                          </div>
                          <small className="text-muted">
                            {material.userCorrectAnswers || 0} correct answers
                          </small>
                        </div>
                      </div>
                    )}
                    
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="text-muted small">
                        {material.attempts || 0} attempts
                      </div>
                      <button 
                        className={`btn ${material.completed ? 'btn-outline-success' : 'btn-primary'} btn-sm`}
                        onClick={() => handleStartPractice(material)}
                      >
                        {material.completed ? (
                          <>
                            <i className="bi bi-arrow-repeat me-1"></i>Retake
                          </>
                        ) : (
                          <>
                            <i className="bi bi-play-circle me-1"></i>Start Practice
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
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

export default StudentPractice;
