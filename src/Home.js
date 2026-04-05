import React, { useEffect, useState, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, getDoc } from 'firebase/firestore';
import axios from 'axios';
import './Home.css';

const firebaseConfig = {
  apiKey: "AIzaSyAYyg5BY1BUwJFzu5DtgxczF_XnN7_mZF8",
  authDomain: "video-recommender-1234.firebaseapp.com",
  projectId: "video-recommender-1234",
  storageBucket: "video-recommender-1234.appspot.com",
  messagingSenderId: "428146721286",
  appId: "1:428146721286:web:8f48bae7b183963a82f987",
  measurementId: "G-KMKWNHSXLC"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [sortBy, setSortBy] = useState('rating');
  const [isScrolled, setIsScrolled] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [userProfile, setUserProfile] = useState({
    age: 25,
    gender: 'Male',
    time_of_day: 'Evening',
    day_of_week: 'Friday'
  });

  const fetchUserProfile = useCallback(async (userId) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId.toString()));
      if (userDoc.exists()) {
        setUserProfile(prev => ({
          ...prev,
          ...userDoc.data(),
          favoriteGenres: Array.isArray(userDoc.data().favoriteGenres) 
            ? userDoc.data().favoriteGenres 
            : ['Action', 'Comedy']
        }));
      }
    } catch (err) {
      console.error("Error fetching user profile:", err);
    }
  }, []);

  const getRecommendations = useCallback(async (profile) => {
    try {
      const response = await axios.post('http://localhost:5000/recommend', {
        age: profile.age || 25,
        gender: profile.gender || 'Male',
        time_of_day: getTimeOfDay(),
        day_of_week: new Date().toLocaleString('en-us', { weekday: 'long' })
      });
      
      if (response.data?.recommendations) {
        // Use the match_percentage directly from the server response
        const recsWithDetails = response.data.recommendations.slice(0, 5).map((rec) => {
          const primaryGenre = rec.genres?.[0] || 'this genre';
          return {
            ...rec,
            match_percentage: rec.match_percentage || 75, // Fallback to 75 if not provided
            reason: rec.reason || `Users in your demographic are likely to enjoy ${primaryGenre} at this time`
          };
        });
        
        setRecommendations(recsWithDetails);
      }
    } catch (err) {
      console.error("Error getting recommendations:", err);
      // Fallback recommendations if server fails
      setRecommendations([
        {
          movie_id: 'fallback1',
          title: 'Popular Action Movie',
          genres: ['Action', 'Adventure'],
          rating: 4.5,
          poster_url: '',
          match_percentage: 78,
          reason: 'Popular among action fans'
        },
        {
          movie_id: 'fallback2',
          title: 'Critically Acclaimed Drama',
          genres: ['Drama'],
          rating: 4.8,
          poster_url: '',
          match_percentage: 85,
          reason: 'Highly rated by critics'
        }
      ]);
    }
  }, []);

  const fetchMovies = useCallback(async () => {
    try {
      const moviesColRef = collection(db, 'movies');
      const querySnapshot = await getDocs(moviesColRef);
      
      const moviesData = querySnapshot.docs.map(doc => {
        const data = doc.data();
        
        let genres = [];
        if (Array.isArray(data.genres)) {
          genres = data.genres;
        } else if (typeof data.genres === 'string') {
          genres = data.genres.split('|').filter(g => g.trim());
        }
        
        let rating = 0;
        if (typeof data.rating === 'number') {
          rating = data.rating;
        } else if (typeof data.rating === 'string') {
          rating = parseFloat(data.rating) || 0;
        }
        
        return {
          movie_id: doc.id,
          ...data,
          poster_url: data.poster_url?.replace('http://', 'https://') || '',
          rating: rating,
          genres: genres
        };
      });
      
      setMovies(moviesData);
      getRecommendations(userProfile);
    } catch (err) {
      setError(`Failed to load movies: ${err.message}`);
      console.error("Firestore error:", err);
    } finally {
      setLoading(false);
    }
  }, [userProfile, getRecommendations]);

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Morning';
    if (hour < 17) return 'Afternoon';
    if (hour < 21) return 'Evening';
    return 'Night';
  };

  const getMatchColor = (percent) => {
    if (percent >= 90) return '#4CAF50';
    if (percent >= 70) return '#8BC34A';
    if (percent >= 50) return '#FFC107';
    if (percent >= 30) return '#FF9800';
    return '#F44336';
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchUserProfile(62);
        await fetchMovies();
      } catch (err) {
        setError(`Initialization failed: ${err.message}`);
        setLoading(false);
      }
    };
    
    loadData();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [fetchUserProfile, fetchMovies]);

  const allGenres = ['All', ...new Set(movies.flatMap(movie => movie.genres || []))];

  const filteredMovies = movies
    .filter(movie =>
      movie.title?.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (selectedGenre === 'All' || movie.genres?.includes(selectedGenre))
    )
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'title') return a.title?.localeCompare(b.title);
      return 0;
    });

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner-container">
          <div className="spinner"></div>
          <div className="spinner-text">
            <h2>Curating Your Movie Experience</h2>
            <p>Loading our premium collection just for you...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <div className="error-content">
          <div className="error-icon">⚠️</div>
          <h2>We Hit a Snag</h2>
          <p className="error-message">{error}</p>
          <div className="error-details">
            <p>Possible causes:</p>
            <ul>
              <li>Network connection issues</li>
              <li>Data format mismatch</li>
              <li>Service temporarily unavailable</li>
            </ul>
          </div>
          <button 
            className="retry-button" 
            onClick={() => {
              setError(null);
              setLoading(true);
              fetchMovies();
            }}
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className={`app-header ${isScrolled ? 'scrolled' : ''}`}>
        <div className="header-container">
          <div className="header-content">
            <div className="logo-container">
              <div className="logo-icon">🎬</div>
              <div className="logo-text">
                <h1 className="header-title">Cinematic Discoveries</h1>
                <p className="header-subtitle">Where great films find their audience</p>
              </div>
            </div>
            <div className="header-actions">
              <button className="header-button premium-button">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
                </svg>
                Premium
              </button>
              <button className="header-button user-button">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="controls-section">
        <div className="controls-container">
          <div className="search-container">
            <div className="search-input-container">
              <input
                type="text"
                placeholder="Search movies by title, genre, or actor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <button className="search-button">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="M21 21l-4.35-4.35"/>
                </svg>
              </button>
            </div>
          </div>

          <div className="filter-container">
            <div className="filter-group">
              <label className="filter-label">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 21V14"/>
                  <path d="M4 10V3"/>
                  <path d="M12 21V12"/>
                  <path d="M12 8V3"/>
                  <path d="M20 21V16"/>
                  <path d="M20 12V3"/>
                  <path d="M1 14h6"/>
                  <path d="M9 8h6"/>
                  <path d="M17 16h6"/>
                </svg>
                Filter by:
              </label>
              <select 
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="filter-select"
              >
                {allGenres.map(genre => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 7 10 13 4"/>
                  <path d="M21 12H9"/>
                  <path d="M21 6H9"/>
                  <path d="M21 18H9"/>
                </svg>
                Sort by:
              </label>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
              >
                <option value="rating">Top Rated</option>
                <option value="title">A-Z</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations Section */}
      <section className="recommendations-section">
        <div className="section-header">
          <h2 className="section-title">
            <span className="highlight-icon">✨</span> Recommended For You
          </h2>
          <p className="section-subtitle">
            Curated based on your preferences and viewing habits
          </p>
        </div>

        {recommendations.length > 0 ? (
          <div className="recommendations-grid">
            {recommendations.map((movie) => (
              <div key={movie.movie_id} className="recommendation-card">
                <div className="recommendation-poster-container">
                  <img
                    src={movie.poster_url || 'https://via.placeholder.com/300x450?text=No+Poster'}
                    alt={movie.title}
                    className="recommendation-poster"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x450?text=Poster+Error';
                    }}
                  />
                  <div className="recommendation-match-badge">
                    <div className="match-percentage" style={{ 
                      backgroundColor: getMatchColor(movie.match_percentage)
                    }}>
                      {movie.match_percentage}%
                    </div>
                    <div className="match-reason">{movie.reason}</div>
                  </div>
                </div>
                <div className="recommendation-details">
                  <h3 className="recommendation-title">{movie.title}</h3>
                  <div className="recommendation-meta">
                    <div className="recommendation-rating">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="#FFD700">
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                      </svg>
                      {movie.rating?.toFixed(1) || 'N/A'}
                    </div>
                    <div className="recommendation-genres">
                      {movie.genres?.slice(0, 2).map((genre, idx) => (
                        <span key={idx} className="genre-tag">{genre}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-recommendations">
            <div className="no-recommendations-content">
              <div className="no-recommendations-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
                </svg>
              </div>
              <h3>Help Us Get to Know You Better</h3>
              <p>We'll personalize your recommendations after you:</p>
              <ul className="recommendation-steps">
                <li>Rate at least 5 movies</li>
                <li>Tell us your favorite genres</li>
                <li>Set up your viewing preferences</li>
              </ul>
              <div className="recommendation-actions">
                <button className="primary-button" onClick={() => {/* Add navigation to profile */}}>
                  Complete Your Profile
                </button>
                <button className="secondary-button" onClick={() => {/* Add navigation to popular movies */}}>
                  Browse Popular Movies
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* All Movies Section */}
      <section className="movies-section">
        <div className="section-header">
          <h2 className="section-title">
            <span className="highlight-icon">🎬</span> All Movies
          </h2>
          <p className="section-subtitle">
            Browse our complete collection of {movies.length} premium titles
          </p>
        </div>

        <div className="movies-grid">
          {filteredMovies.length > 0 ? (
            filteredMovies.map(movie => (
              <div key={movie.movie_id} className="movie-card">
                <div className="movie-poster-container">
                  <img
                    src={movie.poster_url || 'https://via.placeholder.com/300x450?text=No+Poster'}
                    alt={movie.title}
                    className="movie-poster"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x450?text=Poster+Error';
                    }}
                  />
                  <div className="movie-overlay">
                    <div className="movie-rating">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFD700">
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                      </svg>
                      {movie.rating?.toFixed(1) || 'N/A'}
                    </div>
                    <button className="movie-watchlist-button">
                      + Watchlist
                    </button>
                  </div>
                </div>
                <div className="movie-details">
                  <h3 className="movie-title">{movie.title || 'Untitled Movie'}</h3>
                  <div className="movie-genres">
                    {movie.genres?.slice(0, 3).map((genre, index) => (
                      <span key={index} className="genre-tag">{genre}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <div className="no-results-icon">🔍</div>
              <h3>No Matching Titles Found</h3>
              <p>Try adjusting your search criteria or browse our full collection</p>
              <button 
                className="reset-filters"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedGenre('All');
                }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      <footer className="app-footer">
        <div className="footer-container">
          <div className="footer-main">
            <div className="footer-brand">
              <div className="footer-logo">🎬</div>
              <div className="footer-brand-text">
                <h3>Cinematic Discoveries</h3>
                <p>Discover your next favorite film</p>
              </div>
            </div>
            
            <div className="footer-links">
              <div className="footer-column">
                <h4>Browse</h4>
                <ul>
                  <li><a href="#movies">All Movies</a></li>
                  <li><a href="#trending">Trending</a></li>
                  <li><a href="#new">New Releases</a></li>
                  <li><a href="#genres">Genres</a></li>
                </ul>
              </div>
              
              <div className="footer-column">
                <h4>Company</h4>
                <ul>
                  <li><a href="#about">About Us</a></li>
                  <li><a href="#careers">Careers</a></li>
                  <li><a href="#press">Press</a></li>
                  <li><a href="#contact">Contact</a></li>
                </ul>
              </div>
              
              <div className="footer-column">
                <h4>Legal</h4>
                <ul>
                  <li><a href="#privacy">Privacy Policy</a></li>
                  <li><a href="#terms">Terms of Service</a></li>
                  <li><a href="#cookies">Cookie Policy</a></li>
                  <li><a href="#copyright">Copyright</a></li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="footer-bottom">
            <div className="copyright">
              © {new Date().getFullYear()} Cinematic Discoveries. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;