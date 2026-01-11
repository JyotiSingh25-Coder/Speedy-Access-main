import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const subcategories = [
  { name: 'Hospitals', icon: '🏥' },
  { name: 'Eye Hospitals', icon: '👁️' },
  { name: 'Multispeciality Hospitals', icon: '🧬' },
  { name: 'Veterinary Hospitals', icon: '🐾' },
  { name: 'Children Hospitals', icon: '🧒' },
  { name: 'Maternity Hospitals', icon: '🤰' },
  { name: 'Private Hospitals', icon: '🏨' },
  { name: 'ENT Hospitals', icon: '👂' },
  { name: 'Mental Hospitals', icon: '🧠' },
  { name: 'Public Hospitals', icon: '🏛️' },
];

function Medical() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [filteredSubcategories, setFilteredSubcategories] = useState(subcategories);
  const typeFilter = searchParams.get('type');

  useEffect(() => {
    if (typeFilter) {
      setFilteredSubcategories(
        subcategories.filter(subcategory =>
          subcategory.name.toLowerCase().includes(typeFilter.toLowerCase())
        )
      );
    } else {
      setFilteredSubcategories(subcategories);
    }
  }, [typeFilter]);

  return (
    <div className="hospitals-container">
      <div className="banner">
        <h1>Hospitals</h1>
        <img
          src="/your-banner-image.jpg"
          alt="Hospitals Banner"
          className="banner-image"
        />
      </div>

      <div className="subcategories-grid">
        {filteredSubcategories.map(item => (
          // Inside Medical.jsx
          <div
          key={item.name}
          className="subcategory-card"
          onClick={() => navigate(`/services?type=${encodeURIComponent(item.name)}`)}
          style={{ cursor: 'pointer' }}
        >
          <div className="icon">{item.icon}</div>
          <div className="label">{item.name}</div>
        </div>

        ))}
      </div>
    </div>
  );
}

export default Medical;
