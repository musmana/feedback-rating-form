import React, { useState } from 'react';
import './App.css';

const FeedbackForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    rating: 0,
    feedback: '',
    file: null
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [toast, setToast] = useState({ show: false, type: '', message: '' });

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateForm = () => {
    const newErrors = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Rating validation
    if (formData.rating === 0) {
      newErrors.rating = 'Please provide a rating';
    }

    // File validation (optional)
    if (formData.file) {
      const fileSize = formData.file.size / 1024 / 1024; // Convert to MB
      if (fileSize > 2) {
        newErrors.file = 'File size must be less than 2MB';
      }
      if (!formData.file.type.startsWith('image/')) {
        newErrors.file = 'Please upload an image file';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleRatingChange = (rating) => {
    setFormData(prev => ({
      ...prev,
      rating
    }));
    
    if (errors.rating) {
      setErrors(prev => ({
        ...prev,
        rating: ''
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        file
      }));
      
      if (errors.file) {
        setErrors(prev => ({
          ...prev,
          file: ''
        }));
      }
    }
  };

  const showToast = (type, message) => {
    setToast({ show: true, type, message });
    setTimeout(() => {
      setToast({ show: false, type: '', message: '' });
    }, 4000);
  };

  const simulateAPICall = async (data) => {
    // Simulate API call with random success/error
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const isSuccess = Math.random() > 0.3; // 70% success rate
        if (isSuccess) {
          resolve({ success: true, message: 'Feedback submitted successfully!' });
        } else {
          reject({ success: false, message: 'Failed to submit feedback. Please try again.' });
        }
      }, 2000);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showToast('error', 'Please fix the errors before submitting.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await simulateAPICall(formData);
      showToast('success', result.message);
      setIsSubmitted(true);
    } catch (error) {
      showToast('error', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      rating: 0,
      feedback: '',
      file: null
    });
    setErrors({});
    setIsSubmitted(false);
  };

  const StarRating = ({ rating, onRatingChange }) => {
    return (
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`star ${star <= rating ? 'active' : ''}`}
            onClick={() => onRatingChange(star)}
            onMouseEnter={() => {
              if (!isSubmitting) {
                document.querySelectorAll('.star').forEach((s, idx) => {
                  s.classList.toggle('hover', idx < star);
                });
              }
            }}
            onMouseLeave={() => {
              document.querySelectorAll('.star').forEach(s => {
                s.classList.remove('hover');
              });
            }}
            disabled={isSubmitting}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
            </svg>
          </button>
        ))}
        <div className="rating-text">
          {rating > 0 ? `${rating} star${rating > 1 ? 's' : ''}` : 'Select rating'}
        </div>
      </div>
    );
  };

  if (isSubmitted) {
    return (
      <div className="app">
        <div className="container">
          <div className="success-message">
            <div className="success-icon">🎉</div>
            <h2>Thank You for Your Feedback!</h2>
            <p>We appreciate you taking the time to share your experience with us.</p>
            <div className="submission-details">
              <p><strong>Name:</strong> {formData.name}</p>
              <p><strong>Rating:</strong> {formData.rating} star{formData.rating > 1 ? 's' : ''}</p>
              {formData.feedback && <p><strong>Your feedback:</strong> "{formData.feedback}"</p>}
            </div>
            <button 
              className="btn-primary" 
              onClick={resetForm}
            >
              Submit Another Feedback
            </button>
          </div>
        </div>
        
        {toast.show && (
          <div className={`toast ${toast.type}`}>
            {toast.message}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Feedback & Rating</h1>
          <p>We value your opinion! Please share your experience with us.</p>
        </header>

        <form className="feedback-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <h2>Personal Information</h2>
            
            <div className="form-group">
              <label htmlFor="name" className="required">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                className={errors.name ? 'error' : ''}
                disabled={isSubmitting}
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="email" className="required">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email address"
                className={errors.email ? 'error' : ''}
                disabled={isSubmitting}
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>
          </div>

          <div className="form-section">
            <h2>Your Feedback</h2>
            
            <div className="form-group">
              <label className="required">Rating</label>
              <StarRating 
                rating={formData.rating} 
                onRatingChange={handleRatingChange}
              />
              {errors.rating && <span className="error-message">{errors.rating}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="feedback">Feedback Message</label>
              <div className="textarea-container">
                <textarea
                  id="feedback"
                  name="feedback"
                  value={formData.feedback}
                  onChange={handleInputChange}
                  placeholder="Tell us about your experience..."
                  rows="5"
                  disabled={isSubmitting}
                  maxLength="500"
                />
                <div className="char-counter">
                  {formData.feedback.length}/500
                </div>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="file">Upload Screenshot (Optional)</label>
              <div className="file-upload">
                <input
                  type="file"
                  id="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={isSubmitting}
                />
                <label htmlFor="file" className="file-label">
                  {formData.file ? formData.file.name : 'Choose file...'}
                </label>
                <span className="file-hint">Max 2MB • Images only</span>
              </div>
              {errors.file && <span className="error-message">{errors.file}</span>}
              {formData.file && (
                <div className="file-preview">
                  <span>Selected: {formData.file.name}</span>
                  <button 
                    type="button" 
                    className="btn-remove-file"
                    onClick={() => setFormData(prev => ({ ...prev, file: null }))}
                    disabled={isSubmitting}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              className="btn-submit"
              disabled={isSubmitting || formData.rating === 0}
            >
              {isSubmitting ? (
                <>
                  <div className="spinner"></div>
                  Submitting...
                </>
              ) : (
                'Submit Feedback'
              )}
            </button>
          </div>
        </form>
      </div>

      {toast.show && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default FeedbackForm;