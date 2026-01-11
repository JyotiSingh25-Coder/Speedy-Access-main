import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import WelcomePopup from './WelcomePopup';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUtensils,
  faHotel,
  faHospital,
  faRing,
  faMicrophone,
  faSearch,
  faExclamationCircle,
} from '@fortawesome/free-solid-svg-icons';

function Home() {
  const [showPopup, setShowPopup] = useState(true);
  const [location, setLocation] = useState('');
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [recentSearches, setRecentSearches] = useState([]);

  useEffect(() => {
    const storedSearches = JSON.parse(localStorage.getItem('recentSearches')) || [];
    setRecentSearches(storedSearches);
  }, []);
  useEffect(() => {
    const hasVisited = localStorage.getItem('hasVisited');
    setShowPopup(!hasVisited);
  }, []);

  const closePopup = () => {
    setShowPopup(false);
    localStorage.setItem('hasVisited', 'true');
  };

  const handleSearch = () => {
    setError('');
    const lowerQuery = query.toLowerCase().trim();
    const locationParam = location ? `?location=${location}&query=${lowerQuery}` : `?query=${lowerQuery}`;
    if (
      lowerQuery.includes('restaurant') ||
      lowerQuery.includes('hotel') ||
      lowerQuery.includes('hospital') ||
      lowerQuery.includes('clinic') ||
      lowerQuery.includes('medical') ||
      lowerQuery.includes('wedding') ||
      lowerQuery.includes('marriage') ||
      lowerQuery.includes('planner')
    ) {
      const newSearch = { query, location };
      let updatedSearches = [
        newSearch,
        ...recentSearches.filter((s) => s.query !== query || s.location !== location),
      ];
      updatedSearches = updatedSearches.slice(0, 5);
      localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));
      setRecentSearches(updatedSearches);
    }

    if (lowerQuery.includes('restaurant')) {
      navigate(`/restaurants${locationParam}`);
    } else if (lowerQuery.includes('hotel')) {
      navigate(`/hotels${locationParam}`);
    } else if (
      lowerQuery.includes('hospital') ||
      lowerQuery.includes('clinic') ||
      lowerQuery.includes('medical')
    ) {
      navigate(`/hospitals${locationParam}`);
    } else if (
      lowerQuery.includes('wedding') ||
      lowerQuery.includes('marriage') ||
      lowerQuery.includes('planner')
    ) {
      navigate(`/weddingplanning${locationParam}`);
    } else {
      setError("Please enter a more specific search (e.g., 'restaurant', 'hotel').");
    }
  };

  const handleVoiceSearch = () => {
    const recognition =
      new window.webkitSpeechRecognition() || new window.SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.start();
    setIsListening(true);

    recognition.onresult = (event) => {
      const spokenQuery = event.results[0][0].transcript;
      setQuery(spokenQuery);
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('Voice recognition error:', event.error);
      setIsListening(false);
    };
  };

  return (
    <div className="home-container">
      <div className="home-content">
        <div className="top-search-section">
          <h1>Search across Products & Services</h1>

          <div className="input-group mb-3 justify-content-center" style={{ gap: '10px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Enter Location or Pincode"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <input
              type="text"
              className="form-control"
              placeholder="Search for Restaurants, Hotels, etc."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button onClick={handleSearch} className="btn btn-search">
              <FontAwesomeIcon icon={faSearch} />
            </button>
            <button
              onClick={handleVoiceSearch}
              className={`btn btn-voice ${isListening ? 'listening' : 'not-listening'}`}
            >
              <FontAwesomeIcon icon={faMicrophone} />
            </button>
          </div>

          {error && (
            <div className="error-message">
              <FontAwesomeIcon icon={faExclamationCircle} /> {error}
            </div>
          )}
        </div>

        {recentSearches.length > 0 && (
          <div className="recent-searches text-center">
            <h3>Recent Searches</h3>
            <ul
              className="list-unstyled d-flex flex-wrap justify-content-center"
              style={{ gap: '10px' }}
            >
              {recentSearches.map((item, index) => (
                <li key={index}>
                  <button
                    onClick={() => {
                      setQuery(item.query);
                      setLocation(item.location);
                      handleSearch();
                    }}
                    className="btn btn-light border rounded-pill"
                  >
                    {item.query} in {item.location}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showPopup && <WelcomePopup onClose={closePopup} />}

        <div className="category-shortcuts">
          <div
            className="category-card category-restaurants"
            onClick={() => navigate('/restaurants')}
          >
            <FontAwesomeIcon icon={faUtensils} size="3x" />
            <p>Restaurants</p>
          </div>

          <div className="category-card category-hotels" onClick={() => navigate('/hotels')}>
            <FontAwesomeIcon icon={faHotel} size="3x" />
            <p>Hotels</p>
          </div>

          <div className="category-card category-medical" onClick={() => navigate('/hospitals')}>
            <FontAwesomeIcon icon={faHospital} size="3x" />
            <p>Medical</p>
          </div>

          <div
            className="category-card category-weddingplanning"
            onClick={() => navigate('/weddingplanning')}
          >
            <FontAwesomeIcon icon={faRing} size="3x" />
            <p>Wedding Planning</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
