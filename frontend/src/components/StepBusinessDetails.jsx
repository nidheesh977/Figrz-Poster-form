import React from 'react';

function StepBusinessDetails({
  businessName,
  setBusinessName,
  ownerName,
  setOwnerName,
  whatsappNumber,
  setWhatsappNumber,
  businessLocation,
  setBusinessLocation,
  businessCategory,
  setBusinessCategory,
  businessCategories,
  logoFile,
  logoPreview,
  handleLogoChange,
  handleRemoveLogo,
  errors,
  onNextStep
}) {
  return (
    <>
      <div className="screen-title-section">
        <h1 className="screen-title">Tell us about your business</h1>
        <p className="screen-subtitle">Fill in your details and we'll build the perfect poster calendar for you.</p>
      </div>

      <div className="form-grid">
        
        {/* Business Name */}
        <div className="form-group">
          <label className="form-label" htmlFor="businessName">Business Name</label>
          <div className="input-wrapper">
            <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line><path d="M12 17h.01"></path><path d="M17 17h.01"></path><path d="M7 17h.01"></path></svg>
            <input 
              type="text" 
              id="businessName"
              placeholder="Enter Business Name" 
              className="form-input"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
          </div>
          {errors.businessName && <span className="error-text">{errors.businessName}</span>}
        </div>

        {/* Owner Name */}
        <div className="form-group">
          <label className="form-label" htmlFor="ownerName">Owner / Contact Person Name</label>
          <div className="input-wrapper">
            <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            <input 
              type="text" 
              id="ownerName"
              placeholder="Enter Owner Name" 
              className="form-input"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
            />
          </div>
          {errors.ownerName && <span className="error-text">{errors.ownerName}</span>}
        </div>

        {/* WhatsApp Number */}
        <div className="form-group">
          <label className="form-label" htmlFor="whatsappNumber">WhatsApp Number</label>
          <div className="input-wrapper">
            <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
            <input 
              type="tel" 
              id="whatsappNumber"
              placeholder="10-digit WhatsApp number" 
              className="form-input"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
            />
          </div>
          {errors.whatsappNumber && <span className="error-text">{errors.whatsappNumber}</span>}
        </div>

        {/* Business Location */}
        <div className="form-group">
          <label className="form-label" htmlFor="businessLocation">Business Location</label>
          <div className="input-wrapper">
            <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            <input 
              type="text" 
              id="businessLocation"
              placeholder="e.g. Gudalur, Nilgiris" 
              className="form-input"
              value={businessLocation}
              onChange={(e) => setBusinessLocation(e.target.value)}
            />
          </div>
          {errors.businessLocation && <span className="error-text">{errors.businessLocation}</span>}
        </div>

        {/* Business Category Dropdown */}
        <div className="form-group full-width">
          <label className="form-label" htmlFor="businessCategory">Business Category</label>
          <div className="input-wrapper">
            <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
            <select 
              id="businessCategory" 
              className="form-select"
              value={businessCategory}
              onChange={(e) => setBusinessCategory(e.target.value)}
            >
              <option value="">Select your business type</option>
              {businessCategories.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>
          {errors.businessCategory && <span className="error-text">{errors.businessCategory}</span>}
        </div>

        {/* Logo Upload section */}
        <div className="form-group full-width">
          <label className="form-label">Logo Upload section</label>
          
          {!logoPreview ? (
            <div 
              className="logo-upload-zone"
              onClick={() => document.getElementById('logo-file-input').click()}
            >
              <input 
                type="file" 
                id="logo-file-input" 
                style={{ display: 'none' }}
                accept=".png, .jpg, .jpeg, .svg"
                onChange={handleLogoChange}
              />
              <div className="logo-upload-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              </div>
              <div className="logo-upload-text">
                <p>Tap to upload your logo</p>
                <span>Supports JPG, PNG, and SVG formats. Max size 5MB.</span>
              </div>
            </div>
          ) : (
            <div className="logo-preview-container">
              <img src={logoPreview} alt="Logo Preview" className="logo-thumbnail" />
              <div className="logo-details">
                <div className="logo-name">{logoFile?.name}</div>
                <div className="logo-size">{(logoFile?.size / 1024).toFixed(1)} KB</div>
              </div>
              <button type="button" className="remove-logo-btn" onClick={handleRemoveLogo}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
              </button>
            </div>
          )}
          {errors.logo && <span className="error-text">{errors.logo}</span>}
        </div>

      </div>

      {/* Next Step CTA */}
      <button 
        type="button" 
        className="cta-button"
        onClick={onNextStep}
      >
        Select Your Events →
      </button>
    </>
  );
}

export default StepBusinessDetails;
