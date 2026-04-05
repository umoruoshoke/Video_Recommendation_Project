import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import './RegistrationPage.css';

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAYyg5BY1BUwJFzu5DtgxczF_XnN7_mZF8",
  authDomain: "video-recommender-1234.firebaseapp.com",
  projectId: "video-recommender-1234",
  storageBucket: "video-recommender-1234.appspot.com",
  messagingSenderId: "428146721286",
  appId: "1:428146721286:web:8f48bae7b183963a82f987",
  measurementId: "G-KMKWNHSXLC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const RegistrationPage = ({ onRegister }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: 25,
    gender: 'Male',
    location: 'Nigeria',
    language: 'English',
    rating: 4.0,
    genres: {
      Action: false,
      Comedy: false,
      Drama: false,
      'Sci-Fi': false,
      Romance: false,
      Thriller: false,
      Horror: false,
      Documentary: false
    },
    deviceType: 'Mobile'
  });

  const [currentTime, setCurrentTime] = useState({ timeOfDay: '', dayOfWeek: '' });
  const [errors, setErrors] = useState({ password: '', confirmPassword: '', firebase: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const now = new Date();
    const hours = now.getHours();
    const timeOfDay = hours < 12 ? 'Morning' : hours < 17 ? 'Afternoon' : 'Evening';
    const dayOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()];
    setCurrentTime({ timeOfDay, dayOfWeek });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'password' || name === 'confirmPassword') {
      setErrors(prev => ({ ...prev, password: '', confirmPassword: '' }));
    }
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = { password: '', confirmPassword: '' };

    if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
      isValid = false;
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleGenreChange = (genre) => {
    setFormData(prev => ({
      ...prev,
      genres: { ...prev.genres, [genre]: !prev.genres[genre] }
    }));
  };

  const getSelectedGenres = () => {
    return Object.entries(formData.genres)
      .filter(([_, selected]) => selected)
      .map(([genre]) => genre);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrors(prev => ({ ...prev, firebase: '' }));

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const uid = userCredential.user.uid;

      const userPreferenceDoc = {
        user_id: uid,
        username: formData.username,
        email: formData.email,
        age: parseInt(formData.age),
        gender: formData.gender,
        location: formData.location,
        device_type: formData.deviceType,
        time_of_day: currentTime.timeOfDay,
        day_of_week: currentTime.dayOfWeek,
        genre_preferences: getSelectedGenres(),
        language: formData.language,
        rating: parseFloat(formData.rating),
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'userpreference', uid), userPreferenceDoc);
      console.log("✅ userpreference saved for UID:", uid);

      if (onRegister) onRegister();  // Tell App.js user is authenticated
      navigate('/home');
    } catch (error) {
      console.error('Registration error:', error.message);
      let errorMessage = 'Registration failed. Please try again.';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Email already in use';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password should be at least 6 characters';
      }
      setErrors(prev => ({ ...prev, firebase: errorMessage }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="registration-container">
      <div className="registration-card">
        <div className="registration-header">
          <h1>🎬 Create Your Profile</h1>
          <p>Help us recommend perfect movies for you</p>
        </div>

        {errors.firebase && <div className="firebase-error">{errors.firebase}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input type="text" name="username" value={formData.username} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
          </div>

          <div className="form-group">
            <label>Age: {formData.age}</label>
            <input type="range" name="age" min="13" max="100" value={formData.age} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label>Gender</label>
            <select name="gender" value={formData.gender} onChange={handleChange}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <div className="form-group">
            <label>Location</label>
            <input type="text" name="location" value={formData.location} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Preferred Language</label>
            <select name="language" value={formData.language} onChange={handleChange}>
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
              <option value="German">German</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Rate your movie enthusiasm: {formData.rating}</label>
            <input type="range" name="rating" min="1" max="5" step="0.5" value={formData.rating} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label>Favorite Genres</label>
            <div className="genre-selection">
              {Object.keys(formData.genres).map((genre) => (
                <button
                  type="button"
                  key={genre}
                  className={`genre-chip ${formData.genres[genre] ? 'selected' : ''}`}
                  onClick={() => handleGenreChange(genre)}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Device Type</label>
            <div className="device-type-options">
              <label className={`device-option ${formData.deviceType === 'Mobile' ? 'selected' : ''}`}>
                <input 
                  type="radio" 
                  name="deviceType" 
                  value="Mobile" 
                  checked={formData.deviceType === 'Mobile'} 
                  onChange={handleChange} 
                  className="device-radio"
                />
                📱 Mobile
              </label>
              <label className={`device-option ${formData.deviceType === 'Desktop' ? 'selected' : ''}`}>
                <input 
                  type="radio" 
                  name="deviceType" 
                  value="Desktop" 
                  checked={formData.deviceType === 'Desktop'} 
                  onChange={handleChange} 
                  className="device-radio"
                />
                💻 Desktop
              </label>
            </div>
          </div>

          <button type="submit" className="submit-button" disabled={isSubmitting}>
            {isSubmitting ? 'Registering...' : 'Complete Registration'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegistrationPage;