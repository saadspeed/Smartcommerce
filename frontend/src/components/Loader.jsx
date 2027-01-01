import React from 'react';

const Loader = ({ fullPage = false, message = 'Chargement...' }) => {
  if (fullPage) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        gap: '1rem',
      }}>
        <div className="loader-spinner" />
        <p className="loader-text">{message}</p>
      </div>
    );
  }

  return (
    <div className="loader">
      <div className="loader-spinner" />
      <p className="loader-text">{message}</p>
    </div>
  );
};

export default Loader;