
import React from 'react';

const ShopMap = () => {
  const address =
    'Shree Basaveshwar Agro Agencies, Mannur Village, Afzalpur Taluk, Kalaburagi, Karnataka 585217';

  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;

  return (
    <section className="shop-map-section" id="location">
      <div className="section-heading">
        <span>VISIT OUR SHOP</span>
        <h2>Find Us on the Map</h2>
        <p>Visit Shree Basaveshwar Agro Agencies, Mannur.</p>
      </div>

      <div className="shop-map-container">
        <iframe
          title="Shree Basaveshwar Agro Agencies Location"
          src={mapUrl}
          width="100%"
          height="400"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      <a
        className="directions-button"
        href={directionsUrl}
        target="_blank"
        rel="noreferrer"
      >
        Get Directions on Google Maps
      </a>
    </section>
  );
};

export default ShopMap;
