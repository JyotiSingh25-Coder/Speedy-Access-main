import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';

function Services() {
    const [searchParams] = useSearchParams();
    const typeFilter = searchParams.get('type') || 'Hospital';    
    const [services, setServices] = useState([]);
    const [error, setError] = useState('');
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    axios
      .get(`${API_URL}/services/type?type=${encodeURIComponent(typeFilter)}`)
      .then((response) => {
        const data = response.data;
        if (data.length === 0) {
          setError(`No services found for "${typeFilter}"`);
        } else {
          setError('');
        }
        setServices(data);
      })
      .catch((error) => {
        setError('Error fetching data: ' + error.message);
        setServices([]);
      });
  }, [typeFilter]);

  return (
    <div className="services-page">
      <h2>
        <i className="fas fa-hospital"></i> {typeFilter}
      </h2>
      {error && <p className="error-message">{error}</p>}
      <ul className="services-list">
        {services.map((service) => (
          <li key={service._id} className="service-card">
            <h3>{service.name}</h3>
            <p>
              <i className="fas fa-star"></i> Rating: {service.rating}
            </p>
            <p>
              <i className="fas fa-phone"></i> Contact: {service.contact}
            </p>
            <p>
              <i className="fas fa-map-marker-alt"></i> Pincode: {service.pinCode}
            </p>
            {service.imageUrl && (
              <div className="service-image">
                
                 <img src={`${API_URL}/uploads/${service.imageUrl}`} alt={service.name} />

                
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Services;
