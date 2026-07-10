import { useState, useEffect } from 'react';
import Header from './Header';
import StepBusinessDetails from './StepBusinessDetails';
import StepEventSelection from './StepEventSelection';
import StepSuccess from './StepSuccess';
import LivePreview from './LivePreview';
import { API_BASE_URL } from '../config';

function BookingWizard() {
  const [config, setConfig] = useState(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [step, setStep] = useState(1);
  
  // Step 1 Form Fields
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [businessLocation, setBusinessLocation] = useState('');
  const [businessCategory, setBusinessCategory] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  
  // Validation Errors
  const [errors, setErrors] = useState({});
  
  // Step 2 Selection State
  const [selectedEvents, setSelectedEvents] = useState({
    majorFestivals: [],
    regionalFestivals: [],
    nationalCelebrations: [],
    universalDays: [],
    businessSpecific: []
  });

  // Extract config structures
  const businessCategories = config?.businessCategories || [];
  const staticCategories = config?.staticCategories || {};
  const businessSpecificDays = config?.businessSpecificDays || {};

  // Fetch Event Configurations from MongoDB
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/submissions/config`);
        const resData = await response.json();
        if (resData.success && resData.data) {
          setConfig(resData.data);
          
          // Pre-populate default selected events
          const sc = resData.data.staticCategories;
          setSelectedEvents({
            majorFestivals: sc?.majorFestivals ? [...sc.majorFestivals.events] : [],
            regionalFestivals: sc?.regionalFestivals ? [...sc.regionalFestivals.events] : [],
            nationalCelebrations: sc?.nationalCelebrations ? [...sc.nationalCelebrations.events] : [],
            universalDays: sc?.universalDays ? [...sc.universalDays.events] : [],
            businessSpecific: []
          });
        }
      } catch (err) {
        console.error('Error fetching event configuration from backend:', err);
      } finally {
        setLoadingConfig(false);
      }
    };
    fetchConfig();
  }, []);
  
  // Collapsible Accordions State
  const [expandedAccordions, setExpandedAccordions] = useState({
    majorFestivals: true,
    regionalFestivals: false,
    nationalCelebrations: false,
    universalDays: false,
    businessSpecific: false
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);

  // Sync business specific days when business category changes
  useEffect(() => {
    setSelectedEvents(prev => ({
      ...prev,
      businessSpecific: []
    }));
  }, [businessCategory]);

  // Clean preview URL when logo changes
  useEffect(() => {
    return () => {
      if (logoPreview) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  // Calculate totals and pricing
  const totalEventsSelected = 
    selectedEvents.majorFestivals.length +
    selectedEvents.regionalFestivals.length +
    selectedEvents.nationalCelebrations.length +
    selectedEvents.universalDays.length +
    selectedEvents.businessSpecific.length;

  let selectedPackage = 'None';
  let packagePrice = 300;
  let packageMin = 24;
  
  if (totalEventsSelected >= 24 && totalEventsSelected <= 36) {
    selectedPackage = 'Basic';
    packagePrice = 300;
    packageMin = 24;
  } else if (totalEventsSelected >= 37 && totalEventsSelected <= 48) {
    selectedPackage = 'Standard';
    packagePrice = 275;
    packageMin = 37;
  } else if (totalEventsSelected >= 49) {
    selectedPackage = 'Premium';
    packagePrice = 250;
    packageMin = 49;
  } else {
    selectedPackage = 'None';
    packagePrice = 300;
    packageMin = 24;
  }

  // Handle Logo File Input
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size limit (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, logo: 'Logo file size exceeds 5MB limit.' }));
      return;
    }

    // Check extension
    const allowedExtensions = ['png', 'jpg', 'jpeg', 'svg'];
    const extension = file.name.split('.').pop().toLowerCase();
    if (!allowedExtensions.includes(extension)) {
      setErrors(prev => ({ ...prev, logo: 'Only JPG, PNG, and SVG logo files are allowed.' }));
      return;
    }

    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    setErrors(prev => ({ ...prev, logo: null }));
  };

  const handleRemoveLogo = (e) => {
    e.stopPropagation();
    setLogoFile(null);
    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
    }
    setLogoPreview(null);
  };

  // Validate Step 1
  const validateStep1 = () => {
    const newErrors = {};
    if (!businessName.trim()) newErrors.businessName = 'Business Name is required';
    if (!ownerName.trim()) newErrors.ownerName = 'Owner/Contact Person Name is required';
    if (!businessLocation.trim()) newErrors.businessLocation = 'Business Location is required';
    if (!businessCategory) newErrors.businessCategory = 'Please select a business category';
    
    const whatsappPattern = /^[6-9]\d{9}$/;
    if (!whatsappNumber.trim()) {
      newErrors.whatsappNumber = 'WhatsApp Number is required';
    } else if (!whatsappPattern.test(whatsappNumber.trim().replace(/\D/g, ''))) {
      newErrors.whatsappNumber = 'Please enter a valid 10-digit WhatsApp number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep1()) {
      setStep(2);
      window.scrollTo(0, 0);
    }
  };

  const handlePrevStep = () => {
    setStep(1);
    window.scrollTo(0, 0);
  };

  // Toggle Event Chip Selection
  const handleToggleEvent = (category, eventName) => {
    setSelectedEvents(prev => {
      const currentSelected = prev[category] || [];
      const isSelected = currentSelected.includes(eventName);
      
      let updated;
      if (isSelected) {
        updated = currentSelected.filter(e => e !== eventName);
      } else {
        updated = [...currentSelected, eventName];
      }

      return {
        ...prev,
        [category]: updated
      };
    });
  };

  // Toggle Accordion Visibility
  const toggleAccordion = (key) => {
    setExpandedAccordions(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Submit Handler
  const handleSubmit = async () => {
    if (totalEventsSelected < 24) {
      alert('Minimum 24 posters/events are required to submit.');
      return;
    }
    setIsSubmitting(true);
    
    const formData = new FormData();
    formData.append('businessName', businessName);
    formData.append('ownerName', ownerName);
    formData.append('whatsappNumber', whatsappNumber);
    formData.append('businessLocation', businessLocation);
    formData.append('businessCategory', businessCategories.find(c => c.id === businessCategory)?.label || businessCategory);
    formData.append('selectedPackage', selectedPackage);
    formData.append('totalEventsSelected', totalEventsSelected);
    formData.append('selectedEvents', JSON.stringify(selectedEvents));
    
    if (logoFile) {
      formData.append('logo', logoFile);
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/submissions`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setSubmitResult(data.data);
        setStep(3);
      } else {
        alert(data.message || 'An error occurred during submission.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to connect to the server. Please ensure the backend is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset Form
  const handleReset = () => {
    setStep(1);
    setBusinessName('');
    setOwnerName('');
    setWhatsappNumber('');
    setBusinessLocation('');
    setBusinessCategory('');
    setLogoFile(null);
    setLogoPreview(null);
    setErrors({});
    setSelectedEvents({
      majorFestivals: staticCategories.majorFestivals ? [...staticCategories.majorFestivals.events] : [],
      regionalFestivals: staticCategories.regionalFestivals ? [...staticCategories.regionalFestivals.events] : [],
      nationalCelebrations: staticCategories.nationalCelebrations ? [...staticCategories.nationalCelebrations.events] : [],
      universalDays: staticCategories.universalDays ? [...staticCategories.universalDays.events] : [],
      businessSpecific: []
    });
    setExpandedAccordions({
      majorFestivals: true,
      regionalFestivals: false,
      nationalCelebrations: false,
      universalDays: false,
      businessSpecific: false
    });
    setSubmitResult(null);
  };

  // Gather list of selected events to display in Live Preview
  const getSelectedEventsFlatList = () => {
    const list = [];
    Object.keys(selectedEvents).forEach(cat => {
      if (selectedEvents[cat]) {
        selectedEvents[cat].forEach(ev => {
          list.push({ name: ev, category: cat });
        });
      }
    });
    return list;
  };

  const selectedEventsFlat = getSelectedEventsFlatList();

  if (loadingConfig) {
    return (
      <div className="loading-container" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #f8fbfb 0%, #f0f7f7 100%)',
        fontFamily: "'Outfit', sans-serif"
      }}>
        <div className="loading-spinner" style={{
          border: '4px solid rgba(0, 123, 131, 0.1)',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          borderLeftColor: '#007B83',
          animation: 'spin 1s linear infinite',
          marginBottom: '20px'
        }}></div>
        <p style={{ color: '#007B83', fontWeight: 600, fontSize: '18px' }}>Loading configurations...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Header step={step} />

      {/* Main Content Layout */}
      <main className="main-content">
        
        {/* Wizard Form Side Panel */}
        <section className="form-panel">
          
          {/* STEP 1: BUSINESS DETAILS */}
          {step === 1 && (
            <StepBusinessDetails
              businessName={businessName}
              setBusinessName={setBusinessName}
              ownerName={ownerName}
              setOwnerName={setOwnerName}
              whatsappNumber={whatsappNumber}
              setWhatsappNumber={setWhatsappNumber}
              businessLocation={businessLocation}
              setBusinessLocation={setBusinessLocation}
              businessCategory={businessCategory}
              setBusinessCategory={setBusinessCategory}
              businessCategories={businessCategories}
              logoFile={logoFile}
              logoPreview={logoPreview}
              handleLogoChange={handleLogoChange}
              handleRemoveLogo={handleRemoveLogo}
              errors={errors}
              onNextStep={handleNextStep}
            />
          )}

          {/* STEP 2: PACKAGES & EVENT CATEGORIES */}
          {step === 2 && (
            <StepEventSelection
              selectedPackage={selectedPackage}
              packagePrice={packagePrice}
              packageMin={packageMin}
              staticCategories={staticCategories}
              businessSpecificDays={businessSpecificDays}
              selectedEvents={selectedEvents}
              expandedAccordions={expandedAccordions}
              toggleAccordion={toggleAccordion}
              handleToggleEvent={handleToggleEvent}
              businessCategory={businessCategory}
              handlePrevStep={handlePrevStep}
              handleSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              totalEventsSelected={totalEventsSelected}
            />
          )}

          {/* STEP 3: SUCCESS CONFIRMATION */}
          {step === 3 && (
            <StepSuccess
              businessName={businessName}
              whatsappNumber={whatsappNumber}
              businessCategories={businessCategories}
              businessCategory={businessCategory}
              selectedPackage={selectedPackage}
              totalEventsSelected={totalEventsSelected}
              packagePrice={packagePrice}
              submitResult={submitResult}
              handleReset={handleReset}
            />
          )}

        </section>

        {/* Live Preview Panel (Desktop Dashboard View) */}
        <LivePreview
          logoPreview={logoPreview}
          businessName={businessName}
          businessLocation={businessLocation}
          whatsappNumber={whatsappNumber}
          selectedPackage={selectedPackage}
          totalEventsSelected={totalEventsSelected}
          packagePrice={packagePrice}
          selectedEventsFlat={selectedEventsFlat}
        />

      </main>
    </div>
  );
}

export default BookingWizard;
