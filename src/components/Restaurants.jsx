import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './restaurants.css';
import { useLocation } from 'react-router-dom';

function Restaurants() {
const [restaurants, setRestaurants] = useState([]);
const [error, setError] = useState('');
const location = useLocation();
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

useEffect(() => {
const params = new URLSearchParams(location.search);
const queryParam = params.get('query')?.trim().toLowerCase() || '';
const pinCodeParam = params.get('location')?.trim() || '';


const fetchRestaurants = async () => {
  try {
    let response;

    if (queryParam || pinCodeParam) {
      console.log("🔍 Using /services/search with:", { queryParam, pinCodeParam });
      response = await axios.get(`${API_URL}/services/search`, {


params: {
location: pinCodeParam,
query: queryParam || 'restaurant',
},
});


    } else {
      console.log("📄 Using /services/type?type=restaurant");
      response = await axios.get(`${API_URL}/services/type`, {
        params: { type: 'restaurant' },
      });
    }

    if (response.data && response.data.length > 0) {
      setRestaurants(response.data);
      setError('');
    } else {
      setRestaurants([]);
      setError("No Restaurants Found");
    }
  } catch (err) {
    console.error("❌ Error fetching data:", err?.response?.data || err.message);
    setError("Error fetching data");
    setRestaurants([]);
  }
};

fetchRestaurants();


}, [location.search]);

return ( <div className="restaurants-page"> <h2><i className="fas fa-utensils"></i> Restaurants</h2>
{error && <div className="error-message">{error}</div>}


  <ul className="services-list">
    {restaurants.map(restaurant => (
      <li key={restaurant._id} className="service-card">
        <h3>{restaurant.name}</h3>
        <p>⭐ {restaurant.rating} ({restaurant.reviews || 'No Reviews'})</p>
        <p><strong>Address:</strong> {restaurant.address || restaurant.pinCode}</p>
        <p><strong>Category:</strong> {restaurant.category || 'Restaurant'}</p>
        <p><strong>Contact:</strong> <a href={`tel:${restaurant.contact}`}>{restaurant.contact}</a></p>

        {restaurant.imageUrl && (
          <img 
            src={`${API_URL}/${restaurant.imageUrl}`} 
            alt={restaurant.name} 
            className="service-thumbnail"
          />
        )}

        {restaurant.latitude && restaurant.longitude && (
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${restaurant.latitude},${restaurant.longitude}`}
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

export default Restaurants ;
