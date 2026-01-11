import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './hospital.css'; // Create this CSS file similar to your weddingPlanning.css
import { useLocation } from 'react-router-dom';

function Hospital() {
  const [hospitals, setHospitals] = useState([]);
  const [error, setError] = useState('');
  const location = useLocation();
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const queryParam = params.get('query')?.trim().toLowerCase() || '';
    const pinCodeParam = params.get('location')?.trim() || '';

    const fetchHospitals = async () => {
      try {
        let response;

        if (queryParam || pinCodeParam) {
          response = await axios.get(`${API_URL}/services/search`, {
            params: {
              location: pinCodeParam,
              query: queryParam || 'hospital',
            },
          });
        } else {
          response = await axios.get(`${API_URL}/services/type`, {
            params: { type: 'medical' },
          });
        }

        if (response.data && response.data.length > 0) {
          setHospitals(response.data);
          setError('');
        } else {
          setHospitals([]);
          setError('No Hospitals Found');
        }
      } catch (err) {
        console.error("❌ Error fetching data:", err?.response?.data || err.message);
        setError("Error fetching data");
        setHospitals([]);
      }
    };

    fetchHospitals();
  }, [location.search]);

  return (
    <div className="hospital-page">
      <h2><i className="fas fa-hospital"></i> Hospitals</h2>
      {error && <div className="error-message">{error}</div>}
      <ul className="services-list">
        {hospitals.map((hospital) => (
          <li key={hospital._id} className="service-card">
            <h3>{hospital.name}</h3>
            <p>⭐ {hospital.rating} ({hospital.reviews || 'No Reviews'})</p>
            <p><strong>Address:</strong> {hospital.address || hospital.pinCode}</p>
            <p><strong>Category:</strong> {hospital.category || 'Hospital'}</p>
            <p><strong>Contact:</strong> <a href={`tel:${hospital.contact}`}>{hospital.contact}</a></p>
            {hospital.imageUrl && (
              <img 
                src={`${API_URL}/${hospital.imageUrl}`} 
                alt={hospital.name} 
                className="service-thumbnail"
              />
            )}
            {hospital.latitude && hospital.longitude && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${hospital.latitude},${hospital.longitude}`}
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

export default Hospital;
