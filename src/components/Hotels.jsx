import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';

function Hotels() {
  const [hotels, setHotels] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const location = useLocation();
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const locationQuery = searchParams.get('location') || '';
    const query = searchParams.get('query') || 'hotel';

    const fetchHotels = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await axios.get(`${API_URL}/services/search`, {
          params: { location: locationQuery, query }
        });

        if (data.length === 0) {
          setError('No hotels found.');
          setHotels([]);
        } else {
          setHotels(data);
        }
      } catch (err) {
        console.error('Error fetching hotels:', err);
        setError('Failed to load hotels.');
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, [location.search]);

  return (
    <div className="hotels-page">
      <h2><i className="fas fa-hotel"></i> Hotels</h2>

      {loading && <p>Loading hotels...</p>}

      {error && (
        <div className="error-message">
          <i className="fas fa-exclamation-triangle"></i> {error}
        </div>
      )}

      {!loading && !error && hotels.length > 0 && (
        <ul className="services-list">
          {hotels.map(hotel => (
            <li key={hotel._id} className="service-card">
              <h3><i className="fas fa-store"></i> {hotel.name}</h3>
              <p><i className="fas fa-star"></i> Rating: {hotel.rating}</p>
              <p><i className="fas fa-tags"></i> Type: {hotel.type}</p>
              <p><i className="fas fa-phone"></i> Contact: {hotel.contact}</p>
              <p><i className="fas fa-map-marker-alt"></i> Pincode: {hotel.pinCode}</p>
              {hotel.imageUrl && (
                <div className="service-image">
                  <img
                    src={`${API_URL}/${hotel.imageUrl}`}
                    alt={hotel.name}
                    className="service-thumbnail"
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Hotels;
