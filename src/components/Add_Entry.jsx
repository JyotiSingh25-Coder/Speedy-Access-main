import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AddEntry.css';

function Add_Entry() {
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    contact: '',
    pinCode: '',
    rating: '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [location, setLocation] = useState({ lat: '', lng: '' });
  const [message, setMessage] = useState('');
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error obtaining location:', error);
          setMessage('Unable to retrieve your location.');
        }
      );
    } else {
      setMessage('Geolocation is not supported by your browser.');
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!location.lat || !location.lng) {
      setMessage('Location data is missing.');
      return;
    }

    const data = new FormData();
    data.append('name', formData.name);
    data.append('type', formData.type);
    data.append('contact', formData.contact);
    data.append('pinCode', formData.pinCode);
    data.append('rating', formData.rating);
    data.append('lat', location.lat);
    data.append('lng', location.lng);
    data.append('type', formData.type);


    if (imageFile) {
      data.append('image', imageFile);
    }

    try {
      const response = await axios.post(`${API_URL}/services`, data);
      if (response.status === 201) {
        setMessage('Service added successfully!');
        setFormData({
          name: '',
          type: '',
          contact: '',
          pinCode: '',
          rating: '',
        });
        setImageFile(null);
        setImagePreview(null);
        setLocation({ lat: '', lng: '' });
      } else {
        setMessage('Failed to add service.');
      }
    } catch (error) {
      console.error('Error adding service:', error);
      setMessage('An error occurred while adding the service.');
    }
  };

  return (
    <div className="add-entry-container">
      <h2>Add New Service</h2>
      <form onSubmit={handleSubmit} className="add-entry-form">
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Service Name"
          required
        />

        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
          required
        >
          <option value="">Select Type</option>
          <option value="Restaurant">Restaurant</option>
          <option value="Hotel">Hotel</option>
          <option value="Medical">Medical</option>
          <option value="Wedding-Planning">Wedding-Planning</option>
        </select>

        <input
          type="text"
          name="contact"
          value={formData.contact}
          onChange={handleChange}
          placeholder="Contact"
          required
        />

        <input
          type="text"
          name="pinCode"
          value={formData.pinCode}
          onChange={handleChange}
          placeholder="Pin Code"
          required
        />

        <input
          type="number"
          name="rating"
          value={formData.rating}
          onChange={handleChange}
          placeholder="Rating"
          min="0"
          max="5"
          step="0.1"
          required
        />

        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          required
        />

        {imagePreview && (
          <div className="image-preview">
            <img src={imagePreview} alt="Preview" />
          </div>
        )}

        <div className="location-display">
          <label>Detected Location:</label>
          {location.lat && location.lng ? (
            <p>
              Latitude: {location.lat}, Longitude: {location.lng}
            </p>
          ) : (
            <p>Detecting location...</p>
          )}
        </div>

        <button type="submit">Add Service</button>
      </form>

      {message && <p className="message">{message}</p>}
    </div>
  );
}

export default Add_Entry;
