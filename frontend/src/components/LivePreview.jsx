import React from 'react';

function LivePreview({
  logoPreview,
  businessName,
  businessLocation,
  whatsappNumber,
  selectedPackage,
  totalEventsSelected,
  packagePrice,
  selectedEventsFlat
}) {
  return (
    <section className="preview-panel">
      <div className="preview-header">
        <h3 className="preview-title">Live Calendar Preview</h3>
        <p className="preview-subtitle">See how your calendar compiles as you configure it.</p>
      </div>

      <div className="preview-mockup">
        
        {/* Mock Header representing custom business details */}
        <div className="preview-business-card">
          <div className="preview-logo-placeholder">
            {logoPreview ? (
              <img src={logoPreview} alt="Logo" className="preview-logo-image" />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            )}
          </div>
          <div className="preview-business-info">
            <div className="preview-biz-name">
              {businessName || 'Your Business Name'}
            </div>
            <div className="preview-biz-loc">
              📍 {businessLocation || 'Gudalur, Nilgiris'}
            </div>
            {whatsappNumber && (
              <div className="preview-biz-whatsapp">
                🟢 WhatsApp: {whatsappNumber}
              </div>
            )}
          </div>
        </div>

        {/* Package details */}
        <div className="preview-package-summary">
          <div className="preview-summary-left">
            <div className="preview-summary-pkg">{selectedPackage} Package</div>
            <div className="preview-summary-count">{totalEventsSelected} Holidays Configured</div>
          </div>
          <div className="preview-summary-price">
            ₹{packagePrice} <span>/ poster</span>
          </div>
        </div>

        {/* Configured events listing */}
        <div className="preview-events-header">
          Holidays List ({totalEventsSelected})
        </div>
        
        <div className="preview-events-list">
          {selectedEventsFlat.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', padding: '16px' }}>
              No events selected yet. Tweak settings in Step 2.
            </div>
          ) : (
            selectedEventsFlat.map((item, idx) => (
              <div key={idx} className="preview-event-row">
                <div className="preview-event-dot"></div>
                <div className="preview-event-name">{item.name}</div>
              </div>
            ))
          )}
        </div>

      </div>
    </section>
  );
}

export default LivePreview;
