import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

function AdminPanel() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [passkeyInput, setPasskeyInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('submissions');
  
  // Data States
  const [submissions, setSubmissions] = useState([]);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  
  // Editing States
  const [newCatId, setNewCatId] = useState('');
  const [newCatLabel, setNewCatLabel] = useState('');
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatLabel, setEditingCatLabel] = useState('');
  
  // Config Events Editor States
  const [configType, setConfigType] = useState('static'); // 'static' or 'specific'
  const [activeConfigKey, setActiveConfigKey] = useState(''); // e.g. 'majorFestivals' or 'healthcare'
  const [eventsList, setEventsList] = useState([]);
  const [newConfigEvent, setNewConfigEvent] = useState('');
  const [staticTitle, setStaticTitle] = useState('');
  const [staticBullet, setStaticBullet] = useState('');
  
  // Settings States
  const [currentPasskeyInput, setCurrentPasskeyInput] = useState('');
  const [newPasskey, setNewPasskey] = useState('');
  const [confirmPasskey, setConfirmPasskey] = useState('');
  const [passkeyMessage, setPasskeyMessage] = useState({ text: '', type: '' });

  const navigate = useNavigate();

  // Check if already logged in via localStorage
  useEffect(() => {
    const savedKey = localStorage.getItem('admin_passkey');
    if (savedKey) {
      verifySavedPasskey(savedKey);
    }
  }, []);

  const verifySavedPasskey = async (key) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passkey: key })
      });
      const data = await res.json();
      if (data.success) {
        setIsLoggedIn(true);
        fetchDashboardData(key);
      } else {
        localStorage.removeItem('admin_passkey');
      }
    } catch (err) {
      console.error('Error verifying stored passkey', err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (!passkeyInput.trim()) {
      setLoginError('Passkey cannot be empty');
      return;
    }
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passkey: passkeyInput })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('admin_passkey', passkeyInput);
        setIsLoggedIn(true);
        fetchDashboardData(passkeyInput);
      } else {
        setLoginError(data.message || 'Invalid passkey');
      }
    } catch (err) {
      setLoginError('Could not connect to server');
    }
  };

  const fetchDashboardData = async (key) => {
    const token = key || localStorage.getItem('admin_passkey');
    if (!token) return;

    setLoading(true);
    try {
      // Fetch submissions
      const subRes = await fetch(`${API_BASE_URL}/api/admin/submissions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const subData = await subRes.json();
      if (subData.success) {
        setSubmissions(subData.data);
      }

      // Fetch configurations
      const configRes = await fetch(`${API_BASE_URL}/api/admin/config`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const configData = await configRes.json();
      if (configData.success) {
        setConfig(configData.data);
        
        // Set default active tab in Events Manager
        if (configData.data.staticCategories.length > 0) {
          const firstKey = configData.data.staticCategories[0].key;
          setActiveConfigKey(firstKey);
          setEventsList(configData.data.staticCategories[0].events);
          setStaticTitle(configData.data.staticCategories[0].title);
          setStaticBullet(configData.data.staticCategories[0].bullet);
        } else if (configData.data.businessCategories.length > 0) {
          setConfigType('specific');
          const firstKey = configData.data.businessCategories[0].id;
          setActiveConfigKey(firstKey);
          const specDay = configData.data.businessSpecificDays.find(d => d.businessCategory === firstKey);
          setEventsList(specDay ? specDay.events : []);
        }
      }
    } catch (err) {
      console.error('Error fetching admin data', err);
    } finally {
      setLoading(false);
    }
  };

  // Sync editor list when activeConfigKey or configType changes
  useEffect(() => {
    if (!config) return;
    if (configType === 'static') {
      const current = config.staticCategories.find(c => c.key === activeConfigKey);
      if (current) {
        setEventsList(current.events || []);
        setStaticTitle(current.title || '');
        setStaticBullet(current.bullet || '');
      } else {
        setEventsList([]);
        setStaticTitle('');
        setStaticBullet('');
      }
    } else {
      const specDay = config.businessSpecificDays.find(d => d.businessCategory === activeConfigKey);
      setEventsList(specDay ? specDay.events : []);
    }
  }, [activeConfigKey, configType, config]);

  const handleLogout = () => {
    localStorage.removeItem('admin_passkey');
    setIsLoggedIn(false);
    setPasskeyInput('');
    setSubmissions([]);
    setConfig(null);
  };

  const deleteSubmission = async (id) => {
    if (!confirm('Are you sure you want to delete this submission?')) return;
    const token = localStorage.getItem('admin_passkey');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/submissions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setSubmissions(submissions.filter(s => s._id !== id));
        if (selectedSubmission?._id === id) {
          setSelectedSubmission(null);
        }
        alert('Submission deleted successfully');
      } else {
        alert(data.message || 'Failed to delete submission');
      }
    } catch (err) {
      alert('Error connecting to backend');
    }
  };

  // Business Category Management
  const addCategory = async (e) => {
    e.preventDefault();
    if (!newCatId.trim() || !newCatLabel.trim()) {
      alert('Please fill out Category ID and Label');
      return;
    }
    const token = localStorage.getItem('admin_passkey');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/business-category`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id: newCatId.trim(), label: newCatLabel.trim() })
      });
      const data = await res.json();
      if (data.success) {
        alert('Category added successfully');
        setNewCatId('');
        setNewCatLabel('');
        fetchDashboardData(token);
      } else {
        alert(data.message || 'Failed to add category');
      }
    } catch (err) {
      alert('Error connecting to backend');
    }
  };

  const startEditCategory = (cat) => {
    setEditingCatId(cat.id);
    setEditingCatLabel(cat.label);
  };

  const saveEditedCategory = async (id) => {
    if (!editingCatLabel.trim()) {
      alert('Label cannot be empty');
      return;
    }
    const token = localStorage.getItem('admin_passkey');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/business-category/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ label: editingCatLabel.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setEditingCatId(null);
        fetchDashboardData(token);
      } else {
        alert(data.message || 'Failed to update category');
      }
    } catch (err) {
      alert('Error connecting to backend');
    }
  };

  const deleteCategory = async (id) => {
    if (!confirm(`Are you sure you want to delete this category? This will also delete all of its business specific day configurations.`)) return;
    const token = localStorage.getItem('admin_passkey');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/business-category/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        alert('Category deleted successfully');
        fetchDashboardData(token);
      } else {
        alert(data.message || 'Failed to delete category');
      }
    } catch (err) {
      alert('Error connecting to backend');
    }
  };

  // Events Editor Management
  const addEventToConfig = () => {
    if (!newConfigEvent.trim()) return;
    if (eventsList.includes(newConfigEvent.trim())) {
      alert('Event name already exists in this list.');
      return;
    }
    setEventsList([...eventsList, newConfigEvent.trim()]);
    setNewConfigEvent('');
  };

  const removeEventFromConfig = (eventToRemove) => {
    setEventsList(eventsList.filter(ev => ev !== eventToRemove));
  };

  const saveEventsConfig = async () => {
    const token = localStorage.getItem('admin_passkey');
    try {
      let res;
      if (configType === 'static') {
        res = await fetch(`${API_BASE_URL}/api/admin/static-category/${activeConfigKey}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            title: staticTitle,
            bullet: staticBullet,
            events: eventsList
          })
        });
      } else {
        res = await fetch(`${API_BASE_URL}/api/admin/business-specific-day/${activeConfigKey}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            events: eventsList
          })
        });
      }
      
      const data = await res.json();
      if (data.success) {
        alert('Configuration saved successfully!');
        fetchDashboardData(token);
      } else {
        alert(data.message || 'Failed to save configuration');
      }
    } catch (err) {
      alert('Error connecting to backend');
    }
  };

  // Passkey Settings Change
  const handleUpdatePasskey = async (e) => {
    e.preventDefault();
    setPasskeyMessage({ text: '', type: '' });
    
    if (!currentPasskeyInput || !newPasskey || !confirmPasskey) {
      setPasskeyMessage({ text: 'All fields are required', type: 'error' });
      return;
    }
    
    const activePasskey = localStorage.getItem('admin_passkey');
    if (currentPasskeyInput !== activePasskey) {
      setPasskeyMessage({ text: 'Incorrect current passkey', type: 'error' });
      return;
    }
    
    if (newPasskey !== confirmPasskey) {
      setPasskeyMessage({ text: 'New passkeys do not match', type: 'error' });
      return;
    }
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/change-passkey`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activePasskey}`
        },
        body: JSON.stringify({ newPasskey: newPasskey })
      });
      const data = await res.json();
      if (data.success) {
        setPasskeyMessage({ text: 'Passkey updated successfully! Please re-login with your new passkey.', type: 'success' });
        localStorage.setItem('admin_passkey', newPasskey);
        setCurrentPasskeyInput('');
        setNewPasskey('');
        setConfirmPasskey('');
        setTimeout(() => {
          handleLogout();
        }, 2000);
      } else {
        setPasskeyMessage({ text: data.message || 'Failed to change passkey', type: 'error' });
      }
    } catch (err) {
      setPasskeyMessage({ text: 'Error connecting to server', type: 'error' });
    }
  };

  // If not logged in, show the login gate
  if (!isLoggedIn) {
    return (
      <div className="admin-login-container">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <div className="brand-logo-area">
            <div className="brand-icon">F</div>
            <h2>Figrzz Poster Calendar</h2>
            <p>Admin Portal Gate</p>
          </div>
          
          <div className="form-group" style={{ width: '100%' }}>
            <label className="form-label" style={{ textAlign: 'left' }}>Enter Admin Passkey</label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="••••••••"
              value={passkeyInput}
              onChange={(e) => setPasskeyInput(e.target.value)}
              style={{ paddingLeft: '16px' }}
            />
          </div>
          
          {loginError && <p className="error-text" style={{ textAlign: 'center', marginTop: '10px' }}>{loginError}</p>}
          
          <button type="submit" className="cta-button" style={{ marginTop: '12px', width: '100%' }}>
            Enter Admin Panel
          </button>
          
          <button 
            type="button" 
            className="back-link" 
            onClick={() => navigate('/')} 
            style={{ alignSelf: 'center', marginTop: '24px' }}
          >
            ← Back to Wizard
          </button>
        </form>
      </div>
    );
  }

  // Helper to format Date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  return (
    <div className="admin-dashboard">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div className="brand-icon">F</div>
          <div className="admin-brand-details">
            <h1 className="admin-brand-name">Figrzz Admin</h1>
            <p className="admin-brand-role">System Panel</p>
          </div>
        </div>
        
        <nav className="admin-menu">
          <button 
            className={`admin-menu-item ${activeTab === 'submissions' ? 'active' : ''}`}
            onClick={() => { setActiveTab('submissions'); setSelectedSubmission(null); }}
          >
            <span className="menu-icon">📋</span> Submissions
          </button>
          
          <button 
            className={`admin-menu-item ${activeTab === 'categories' ? 'active' : ''}`}
            onClick={() => setActiveTab('categories')}
          >
            <span className="menu-icon">🏷️</span> Business Categories
          </button>
          
          <button 
            className={`admin-menu-item ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => setActiveTab('events')}
          >
            <span className="menu-icon">📅</span> Events Manager
          </button>
          
          <button 
            className={`admin-menu-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <span className="menu-icon">⚙️</span> Settings
          </button>
        </nav>
        
        <div className="admin-sidebar-footer">
          <button className="admin-logout-btn" onClick={handleLogout}>
            Logout Panel
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-content-area">
        {loading ? (
          <div className="admin-loading-state">
            <div className="loading-spinner"></div>
            <p>Fetching database information...</p>
          </div>
        ) : (
          <>
            {/* SUBMISSIONS TAB */}
            {activeTab === 'submissions' && (
              <div className="admin-tab-pane">
                <div className="admin-section-header">
                  <h2>Client Poster Submissions</h2>
                  <p className="admin-section-subtitle">Total submissions registered: {submissions.length}</p>
                </div>
                
                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Date Joined</th>
                        <th>Business Name</th>
                        <th>Owner / Contact</th>
                        <th>WhatsApp</th>
                        <th>Location</th>
                        <th>Category</th>
                        <th>Package</th>
                        <th>Events</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {submissions.length === 0 ? (
                        <tr>
                          <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                            No submissions found in MongoDB.
                          </td>
                        </tr>
                      ) : (
                        submissions.map((sub) => (
                          <tr key={sub._id} className={selectedSubmission?._id === sub._id ? 'selected-row' : ''}>
                            <td className="date-cell">{formatDate(sub.createdAt)}</td>
                            <td className="bold-cell">{sub.businessName}</td>
                            <td>{sub.ownerName}</td>
                            <td>
                              <a 
                                href={`https://wa.me/${sub.whatsappNumber.replace(/\D/g, '')}`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="whatsapp-link"
                              >
                                {sub.whatsappNumber} 💬
                              </a>
                            </td>
                            <td>{sub.businessLocation}</td>
                            <td>
                              <span className="category-badge">{sub.businessCategory}</span>
                            </td>
                            <td>
                              <span className={`pkg-badge pkg-${sub.selectedPackage.toLowerCase()}`}>
                                {sub.selectedPackage}
                              </span>
                            </td>
                            <td style={{ fontWeight: 600 }}>{sub.totalEventsSelected}</td>
                            <td className="action-buttons-cell">
                              <button 
                                className="btn-table btn-view"
                                onClick={() => setSelectedSubmission(sub)}
                              >
                                View
                              </button>
                              <button 
                                className="btn-table btn-delete"
                                onClick={() => deleteSubmission(sub._id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Submissions Detail Pane */}
                {selectedSubmission && (
                  <div className="detail-modal-overlay" onClick={() => setSelectedSubmission(null)}>
                    <div className="detail-modal-card" onClick={(e) => e.stopPropagation()}>
                      <div className="detail-modal-header">
                        <h3>Booking Details: {selectedSubmission.businessName}</h3>
                        <button className="close-modal" onClick={() => setSelectedSubmission(null)}>×</button>
                      </div>
                      
                      <div className="detail-modal-body">
                        <div className="detail-grid">
                          <div className="detail-block">
                            <label>Owner / Contact</label>
                            <p>{selectedSubmission.ownerName}</p>
                          </div>
                          <div className="detail-block">
                            <label>WhatsApp Number</label>
                            <p>
                              <a 
                                href={`https://wa.me/${selectedSubmission.whatsappNumber.replace(/\D/g, '')}`} 
                                target="_blank" 
                                rel="noreferrer"
                                style={{ color: 'var(--primary)', fontWeight: 600 }}
                              >
                                {selectedSubmission.whatsappNumber} (Direct Chat)
                              </a>
                            </p>
                          </div>
                          <div className="detail-block">
                            <label>Location</label>
                            <p>{selectedSubmission.businessLocation}</p>
                          </div>
                          <div className="detail-block">
                            <label>Category</label>
                            <p>{selectedSubmission.businessCategory}</p>
                          </div>
                          <div className="detail-block">
                            <label>Package / Cost</label>
                            <p>
                              <strong style={{ color: 'var(--accent)' }}>{selectedSubmission.selectedPackage} Package</strong>
                            </p>
                          </div>
                          <div className="detail-block">
                            <label>Total Selected Posters</label>
                            <p>{selectedSubmission.totalEventsSelected} Events</p>
                          </div>
                          
                          {selectedSubmission.logoUrl && (
                            <div className="detail-block full-width">
                              <label>Uploaded Business Logo</label>
                              <div className="detail-logo-container">
                                <img 
                                  src={`${API_BASE_URL}${selectedSubmission.logoUrl}`} 
                                  alt="Business Logo" 
                                  className="detail-logo-image" 
                                />
                                <a 
                                  href={`${API_BASE_URL}${selectedSubmission.logoUrl}`} 
                                  target="_blank" 
                                  rel="noreferrer" 
                                  className="download-logo-link"
                                >
                                  Open Logo in New Tab
                                </a>
                              </div>
                            </div>
                          )}
                        </div>

                        <hr className="divider" />
                        
                        <h4 className="detail-events-title">Selected Events by category</h4>
                        <div className="detail-events-group-container">
                          {selectedSubmission.selectedEvents && 
                            Object.keys(selectedSubmission.selectedEvents).map((catName) => {
                              const list = selectedSubmission.selectedEvents[catName];
                              if (!list || list.length === 0) return null;
                              return (
                                <div key={catName} className="detail-category-card">
                                  <h5>{catName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</h5>
                                  <div className="detail-chips-list">
                                    {list.map((ev, i) => (
                                      <span key={i} className="detail-event-chip">{ev}</span>
                                    ))}
                                  </div>
                                </div>
                              );
                            })
                          }
                        </div>
                      </div>
                      
                      <div className="detail-modal-footer">
                        <button className="cta-button" onClick={() => setSelectedSubmission(null)}>
                          Close Details
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CATEGORIES TAB */}
            {activeTab === 'categories' && (
              <div className="admin-tab-pane">
                <div className="admin-section-header">
                  <h2>Business Categories</h2>
                  <p className="admin-section-subtitle">Manage business categories available in Step 1 of the booking form.</p>
                </div>

                <div className="admin-split-layout">
                  {/* List of categories */}
                  <div className="admin-card-pane">
                    <h3 className="pane-title">Category List</h3>
                    <div className="categories-list-grid">
                      {config?.businessCategories.map((cat) => (
                        <div key={cat._id} className="category-item-card">
                          {editingCatId === cat.id ? (
                            <div className="edit-category-row">
                              <input 
                                type="text" 
                                className="form-input" 
                                value={editingCatLabel}
                                onChange={(e) => setEditingCatLabel(e.target.value)}
                              />
                              <button className="btn-save-edit" onClick={() => saveEditedCategory(cat.id)}>
                                Save
                              </button>
                              <button className="btn-cancel-edit" onClick={() => setEditingCatId(null)}>
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="category-details">
                                <span className="cat-id-badge">{cat.id}</span>
                                <span className="cat-label-text">{cat.label}</span>
                              </div>
                              <div className="category-actions">
                                <button className="btn-icon btn-edit" onClick={() => startEditCategory(cat)}>
                                  Edit
                                </button>
                                <button className="btn-icon btn-delete" onClick={() => deleteCategory(cat.id)}>
                                  Delete
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Add New category */}
                  <div className="admin-card-pane">
                    <h3 className="pane-title">Create Business Category</h3>
                    <form className="admin-form-box" onSubmit={addCategory}>
                      <div className="form-group">
                        <label className="form-label">Category ID (Lowercase, no spaces)</label>
                        <input 
                          type="text" 
                          className="form-input" 
                          placeholder="e.g. gym, beauty_parlour"
                          value={newCatId}
                          onChange={(e) => setNewCatId(e.target.value)}
                          style={{ paddingLeft: '16px' }}
                        />
                      </div>
                      
                      <div className="form-group">
                        <label className="form-label">Display Name / Label</label>
                        <input 
                          type="text" 
                          className="form-input" 
                          placeholder="e.g. Gym / Fitness Center"
                          value={newCatLabel}
                          onChange={(e) => setNewCatLabel(e.target.value)}
                          style={{ paddingLeft: '16px' }}
                        />
                      </div>

                      <button type="submit" className="cta-button" style={{ marginTop: '10px' }}>
                        Add Category
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* EVENTS MANAGER TAB */}
            {activeTab === 'events' && (
              <div className="admin-tab-pane">
                <div className="admin-section-header">
                  <h2>Events & Festivals Configurations</h2>
                  <p className="admin-section-subtitle">Add, edit, or remove individual events from the Booking Wizard selection tags.</p>
                </div>

                <div className="events-manager-container">
                  {/* Select Configuration Section */}
                  <div className="events-source-selector">
                    <div className="toggle-group">
                      <button 
                        className={`toggle-btn ${configType === 'static' ? 'active' : ''}`}
                        onClick={() => {
                          setConfigType('static');
                          if (config?.staticCategories.length > 0) {
                            setActiveConfigKey(config.staticCategories[0].key);
                          }
                        }}
                      >
                        Static Indian Categories
                      </button>
                      <button 
                        className={`toggle-btn ${configType === 'specific' ? 'active' : ''}`}
                        onClick={() => {
                          setConfigType('specific');
                          if (config?.businessCategories.length > 0) {
                            setActiveConfigKey(config.businessCategories[0].id);
                          }
                        }}
                      >
                        Business Specific Days
                      </button>
                    </div>

                    <div className="config-key-list">
                      {configType === 'static' ? (
                        config?.staticCategories.map((sc) => (
                          <button 
                            key={sc._id}
                            className={`config-key-item ${activeConfigKey === sc.key ? 'active' : ''}`}
                            onClick={() => setActiveConfigKey(sc.key)}
                          >
                            <span style={{marginRight: '6px'}}>{sc.bullet}</span> {sc.title}
                          </button>
                        ))
                      ) : (
                        config?.businessCategories.map((bc) => (
                          <button 
                            key={bc._id}
                            className={`config-key-item ${activeConfigKey === bc.id ? 'active' : ''}`}
                            onClick={() => setActiveConfigKey(bc.id)}
                          >
                            🏷️ {bc.label}
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Main Editing Area */}
                  <div className="events-editor-card">
                    <div className="editor-card-header">
                      <h3>Configure Selected Group</h3>
                      <button className="cta-button btn-save-events" onClick={saveEventsConfig}>
                        Save Configuration
                      </button>
                    </div>

                    <div className="editor-card-body">
                      {configType === 'static' && (
                        <div className="static-metadata-fields" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '20px' }}>
                          <div className="form-group">
                            <label className="form-label">Category Title</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={staticTitle}
                              onChange={(e) => setStaticTitle(e.target.value)}
                              style={{ paddingLeft: '16px' }}
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Bullet / Icon</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={staticBullet}
                              onChange={(e) => setStaticBullet(e.target.value)}
                              placeholder="e.g. 🎉"
                              style={{ paddingLeft: '16px' }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Add new event box */}
                      <div className="add-event-tag-row">
                        <input 
                          type="text" 
                          className="form-input" 
                          placeholder="Type new event name and press Add..."
                          value={newConfigEvent}
                          onChange={(e) => setNewConfigEvent(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') addEventToConfig();
                          }}
                          style={{ paddingLeft: '16px' }}
                        />
                        <button className="cta-button" onClick={addEventToConfig} style={{ width: 'auto', whiteSpace: 'nowrap' }}>
                          + Add Event
                        </button>
                      </div>

                      {/* Current list of events as editable chips */}
                      <div className="current-chips-section">
                        <label className="form-label" style={{ marginBottom: '12px', display: 'block' }}>
                          Current Event List ({eventsList.length} tags)
                        </label>
                        
                        <div className="chips-editor-container">
                          {eventsList.length === 0 ? (
                            <div className="accordion-placeholder" style={{ width: '100%' }}>
                              No events added to this category. Type above to add one.
                            </div>
                          ) : (
                            eventsList.map((ev, i) => (
                              <span key={i} className="event-edit-chip">
                                {ev}
                                <button className="remove-chip-x" onClick={() => removeEventFromConfig(ev)}>×</button>
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
              <div className="admin-tab-pane" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <div className="admin-section-header">
                  <h2>Portal Administrator Settings</h2>
                  <p className="admin-section-subtitle">Update passkey credentials for database admin gate.</p>
                </div>

                <div className="admin-card-pane">
                  <h3 className="pane-title">Change Gate Passkey</h3>
                  
                  <form onSubmit={handleUpdatePasskey} className="admin-form-box">
                    <div className="form-group">
                      <label className="form-label">Current Passkey</label>
                      <input 
                        type="password" 
                        className="form-input" 
                        value={currentPasskeyInput}
                        onChange={(e) => setCurrentPasskeyInput(e.target.value)}
                        placeholder="••••••••"
                        style={{ paddingLeft: '16px' }}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">New Passkey</label>
                      <input 
                        type="password" 
                        className="form-input" 
                        value={newPasskey}
                        onChange={(e) => setNewPasskey(e.target.value)}
                        placeholder="••••••••"
                        style={{ paddingLeft: '16px' }}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Confirm New Passkey</label>
                      <input 
                        type="password" 
                        className="form-input" 
                        value={confirmPasskey}
                        onChange={(e) => setConfirmPasskey(e.target.value)}
                        placeholder="••••••••"
                        style={{ paddingLeft: '16px' }}
                      />
                    </div>

                    {passkeyMessage.text && (
                      <p className={`error-text ${passkeyMessage.type === 'success' ? 'success-text' : ''}`} style={{ textAlign: 'center', marginTop: '10px' }}>
                        {passkeyMessage.text}
                      </p>
                    )}

                    <button type="submit" className="cta-button" style={{ marginTop: '16px' }}>
                      Change Admin Passkey
                    </button>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default AdminPanel;
