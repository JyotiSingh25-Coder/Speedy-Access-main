import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './weddingPlanning.css';
import { useLocation } from 'react-router-dom';

function WeddingPlanning() {
  const [planners, setPlanners] = useState([]);
  const [error, setError] = useState('');
  const location = useLocation();
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const queryParam = params.get('query')?.trim().toLowerCase() || '';
    const pinCodeParam = params.get('location')?.trim() || '';

    const fetchPlanners = async () => {
      try {
        let response;

        if (queryParam || pinCodeParam) {
          response = await axios.get(`${API_URL}/services/search`, {
            params: {
              location: pinCodeParam,
              query: queryParam || 'wedding',
            },
          });
        } else {
          response = await axios.get(`${API_URL}/services/type`, {
            params: { type: 'wedding-planning' },
          });
        }

        if (response.data && response.data.length > 0) {
          setPlanners(response.data);
          setError('');
        } else {
          setPlanners([]);
          setError('No Wedding Planners Found');
        }
      } catch (err) {
        console.error("❌ Error fetching data:", err?.response?.data || err.message);
        setError("Error fetching data");
        setPlanners([]);
      }
    };

    fetchPlanners();
  }, [location.search]);

  return (
    <div className="wedding-page">
      <h2><i className="fas fa-ring"></i> Wedding Planning</h2>
      {error && <div className="error-message">{error}</div>}
      <ul className="services-list">
        {planners.map((planner) => (
          <li key={planner._id} className="service-card">
            <h3>{planner.name}</h3>
            <p>⭐ {planner.rating} ({planner.reviews || 'No Reviews'})</p>
            <p><strong>Address:</strong> {planner.address || planner.pinCode}</p>
            <p><strong>Category:</strong> {planner.category || 'Wedding Planning'}</p>
            <p><strong>Contact:</strong> <a href={`tel:${planner.contact}`}>{planner.contact}</a></p>
            {planner.imageUrl && (
              <img 
                src={`${API_URL}/${planner.imageUrl}`} 
                alt={planner.name} 
                className="service-thumbnail"
              />
            )}
            {planner.latitude && planner.longitude && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${planner.latitude},${planner.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="map-direction-link"
              >
                <i className="fas fa-map-marker-alt"></i> Get Directions
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default WeddingPlanning;
