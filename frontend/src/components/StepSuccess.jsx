import React from 'react';

function StepSuccess({
  businessName,
  whatsappNumber,
  businessCategories,
  businessCategory,
  selectedPackage,
  totalEventsSelected,
  packagePrice,
  submitResult,
  handleReset
}) {
  return (
    <div className="success-card">
      <div className="success-icon-wrapper">
        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
      </div>
      
      <h1 className="success-title">Booking Complete!</h1>
      <p className="success-message">
        Thank you, <strong>{businessName}</strong>! Your customized festival poster calendar has been registered. 
        Our design team at Figrzz Creative Labs will review your requirements and reach out via WhatsApp shortly.
      </p>

      <div className="success-details">
        <div className="success-detail-row">
          <span className="success-detail-label">WhatsApp Number</span>
          <span className="success-detail-value">{whatsappNumber}</span>
        </div>
        <div className="success-detail-row">
          <span className="success-detail-label">Business Category</span>
          <span className="success-detail-value">
            {businessCategories.find(c => c.id === businessCategory)?.label || businessCategory}
          </span>
        </div>
        <div className="success-detail-row">
          <span className="success-detail-label">Assigned Package</span>
          <span className="success-detail-value" style={{ color: 'var(--accent)', fontWeight: 800 }}>
            {selectedPackage}
          </span>
        </div>
        <div className="success-detail-row">
          <span className="success-detail-label">Events Selected</span>
          <span className="success-detail-value">{totalEventsSelected} Events</span>
        </div>
        <div className="success-detail-row">
          <span className="success-detail-label">Price Rate</span>
          <span className="success-detail-value">₹{packagePrice} / poster</span>
        </div>
        {submitResult?.logoUrl && (
          <div className="success-detail-row">
            <span className="success-detail-label">Logo Uploaded</span>
            <span className="success-detail-value" style={{ color: 'var(--primary)' }}>Yes</span>
          </div>
        )}
      </div>

      <button type="button" className="reset-button" onClick={handleReset}>
        Create Another Calendar
      </button>
    </div>
  );
}

export default StepSuccess;
