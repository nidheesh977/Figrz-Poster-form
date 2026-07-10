import React from 'react';

function Header({ step }) {
  return (
    <header className="app-header">
      <div className="logo-container">
        <div className="brand-icon">F</div>
        <div className="brand-name">Figrzz <span>Calendar</span></div>
      </div>
      
      {step < 3 && (
        <div className="progress-tracker">
          <div className="step-label">Step <span>{step}</span> of 2</div>
          <div className="progress-bar-container">
            <div 
              className="progress-bar" 
              style={{ width: step === 1 ? '50%' : '100%' }}
            ></div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
