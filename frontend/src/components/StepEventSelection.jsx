import React from 'react';

function StepEventSelection({
  selectedPackage,
  packagePrice,
  packageMin,
  staticCategories,
  businessSpecificDays,
  selectedEvents,
  expandedAccordions,
  toggleAccordion,
  handleToggleEvent,
  businessCategory,
  handlePrevStep,
  handleSubmit,
  isSubmitting,
  totalEventsSelected
}) {
  return (
    <>
      {/* Back Link */}
      <button type="button" className="back-link" onClick={handlePrevStep}>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        Back to Business Details
      </button>

      <div className="screen-title-section">
        <h1 className="screen-title">Choose Your Poster Package</h1>
        <p className="screen-subtitle">Select events below — your best package will be highlighted automatically.</p>
      </div>

      {/* Package cards section */}
      <div className="packages-grid">
        {/* Basic Card */}
        <div className={`package-card ${selectedPackage === 'Basic' ? 'highlighted' : ''}`}>
          <div className="package-title">Basic</div>
          <div className="package-min-posters">24 - 36 Posters</div>
          <div className="package-price">₹300 <span>/ poster</span></div>
          <div className="package-desc">Perfect for small, core holiday promotions</div>
        </div>

        {/* Standard Card */}
        <div className={`package-card ${selectedPackage === 'Standard' ? 'highlighted' : ''}`}>
          <div className="package-badge">Recommended</div>
          <div className="package-title">Standard</div>
          <div className="package-min-posters">37 - 48 Posters</div>
          <div className="package-price">₹275 <span>/ poster</span></div>
          <div className="package-desc">Best coverage for active year-round branding</div>
        </div>

        {/* Premium Card */}
        <div className={`package-card ${selectedPackage === 'Premium' ? 'highlighted' : ''}`}>
          <div className="package-badge">Best Value</div>
          <div className="package-title">Premium</div>
          <div className="package-min-posters">49+ Posters</div>
          <div className="package-price">₹250 <span>/ poster</span></div>
          <div className="package-desc">Complete social media footprint for absolute reach</div>
        </div>
      </div>

      <div className="screen-title-section" style={{ marginTop: '12px' }}>
        <h2 className="screen-title" style={{ fontSize: '22px' }}>Select Your Events</h2>
        <p className="screen-subtitle" style={{ fontSize: '14px' }}>Tap a category to expand and choose events.</p>
      </div>

      {/* Accordions */}
      <div className="accordions-section">
        {/* Render static accordions */}
        {Object.keys(staticCategories).map(catKey => {
          const cat = staticCategories[catKey];
          const selectedCount = selectedEvents[catKey]?.length || 0;
          const isExpanded = expandedAccordions[catKey];

          return (
            <div 
              key={catKey} 
              className={`accordion-item ${isExpanded ? 'expanded' : ''}`}
            >
              <button 
                type="button"
                className="accordion-header"
                onClick={() => toggleAccordion(catKey)}
              >
                <div className="accordion-title-container">
                  <span className="accordion-icon-bullet">{cat.bullet}</span>
                  <span className="accordion-title">{cat.title}</span>
                  <span className="accordion-badge">{selectedCount} Selected</span>
                </div>
                <svg className="accordion-arrow" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              <div className="accordion-content">
                <div className="accordion-inner">
                  <div className="chips-container">
                    {cat.events.map(ev => {
                      const isSelected = selectedEvents[catKey]?.includes(ev);
                      return (
                        <div 
                          key={ev} 
                          className={`event-chip ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleToggleEvent(catKey, ev)}
                        >
                          {ev}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Business Specific Days Accordion */}
        <div className={`accordion-item ${expandedAccordions.businessSpecific ? 'expanded' : ''}`}>
          <button 
            type="button"
            className="accordion-header"
            onClick={() => toggleAccordion('businessSpecific')}
          >
            <div className="accordion-title-container">
              <span className="accordion-icon-bullet">🏢</span>
              <span className="accordion-title">Business Specific Days</span>
              {businessCategory && (
                <span className="accordion-badge">
                  {selectedEvents.businessSpecific?.length || 0} Selected
                </span>
              )}
            </div>
            <svg className="accordion-arrow" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </button>
          <div className="accordion-content">
            <div className="accordion-inner">
              {!businessCategory ? (
                <div className="accordion-placeholder">
                  ⚠️ Please select your business category in Step 1
                </div>
              ) : (
                <div className="chips-container">
                  {businessSpecificDays[businessCategory]?.map(ev => {
                    const isSelected = selectedEvents.businessSpecific?.includes(ev);
                    return (
                      <div 
                        key={ev} 
                        className={`event-chip ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleToggleEvent('businessSpecific', ev)}
                      >
                        {ev}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="sticky-action-bar">
        <div className="sticky-stats">
          <div className="stats-count" style={{ color: totalEventsSelected < 24 ? '#ef4444' : 'var(--primary)' }}>
            {totalEventsSelected} Events Selected
          </div>
          <div className="stats-label" style={{ color: totalEventsSelected < 24 ? '#ef4444' : 'var(--text-muted)', fontWeight: totalEventsSelected < 24 ? 600 : 'normal' }}>
            {totalEventsSelected < 24 ? '⚠️ Minimum 24 required' : `Selected Package: ${selectedPackage}`}
          </div>
        </div>

        <button 
          type="button" 
          className="cta-button"
          disabled={isSubmitting}
          onClick={handleSubmit}
        >
          {isSubmitting ? (
            <>
              <div className="spinner"></div>
              Submitting...
            </>
          ) : (
            <>Submit & Get Your Calendar →</>
          )}
        </button>
      </div>
    </>
  );
}

export default StepEventSelection;
