import React, { useState, useMemo, useEffect } from 'react';
import { ChevronDown, Copy, Check, Search, Star, X, Eye, EyeOff, Filter, Download } from 'lucide-react';

const PublicRecordsBotUltimate = () => {
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [userInfo, setUserInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    dateOfBirth: '',
    ssn: '',
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState(new Set());
  const [completed, setCompleted] = useState(new Set());
  const [favorites, setFavorites] = useState(new Set());
  const [copiedId, setCopiedId] = useState(null);
  const [showSSN, setShowSSN] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const itemsPerPage = 15;

  // Load database
  useEffect(() => {
    // In production, this would fetch from your backend
    // For now, generate a realistic dataset
    const generateWebsites = () => {
      // This is the actual data you'll use - import from the JSON file
      const sampleData = [
        { id: "irs", name: "IRS - Internal Revenue Service", category: "Federal Government Agencies", fields: ["firstName", "lastName", "ssn", "dateOfBirth", "email"] },
        { id: "ss-admin", name: "Social Security Administration", category: "Federal Government Agencies", fields: ["firstName", "lastName", "ssn", "dateOfBirth"] },
        { id: "nara", name: "National Archives & Records Admin", category: "Federal Government Agencies", fields: ["firstName", "lastName", "email", "phone"] },
        // Add more sites from your database
      ];
      
      setWebsites(sampleData);
      setLoading(false);
    };
    
    // Option: Load from imported JSON
    // const importedData = require('./public_records_1000_sites.json');
    // setWebsites(importedData.websites);
    
    // For now, we'll use sample data
    setTimeout(generateWebsites, 500);
  }, []);

  // Get unique categories
  const categories = useMemo(() => {
    if (!websites.length) return [];
    return [...new Set(websites.map(site => site.category))].sort();
  }, [websites]);

  // Filter and search
  const filteredWebsites = useMemo(() => {
    if (!websites.length) return [];
    
    let filtered = websites;

    // Category filter
    if (selectedCategories.size > 0) {
      filtered = filtered.filter(site => selectedCategories.has(site.category));
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(site => 
        site.name.toLowerCase().includes(query) ||
        site.category.toLowerCase().includes(query)
      );
    }

    // Favorites filter
    if (showFavoritesOnly) {
      filtered = filtered.filter(site => favorites.has(site.id));
    }

    return filtered;
  }, [searchQuery, selectedCategories, showFavoritesOnly, favorites, websites]);

  // Pagination
  const totalPages = Math.ceil(filteredWebsites.length / itemsPerPage);
  const paginatedWebsites = filteredWebsites.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleInputChange = (field, value) => {
    setUserInfo(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleCategory = (category) => {
    const newCategories = new Set(selectedCategories);
    if (newCategories.has(category)) {
      newCategories.delete(category);
    } else {
      newCategories.add(category);
    }
    setSelectedCategories(newCategories);
    setCurrentPage(1);
  };

  const toggleComplete = (siteId) => {
    const newCompleted = new Set(completed);
    if (newCompleted.has(siteId)) {
      newCompleted.delete(siteId);
    } else {
      newCompleted.add(siteId);
    }
    setCompleted(newCompleted);
  };

  const toggleFavorite = (siteId) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(siteId)) {
      newFavorites.delete(siteId);
    } else {
      newFavorites.add(siteId);
    }
    setFavorites(newFavorites);
  };

  const copyFormData = (siteId) => {
    const site = websites.find(s => s.id === siteId);
    if (!site) return;
    
    const formData = site.fields
      .map(field => {
        const fieldLabel = field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
        return `${fieldLabel}: ${userInfo[field] || ''}`;
      })
      .join('\n');
    
    navigator.clipboard.writeText(formData);
    setCopiedId(siteId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const downloadCompleted = () => {
    const completedSites = websites.filter(s => completed.has(s.id));
    const csv = [
      'Website Name,Category,Status,Completed Date',
      ...completedSites.map(s => `"${s.name}","${s.category}","Completed","${new Date().toLocaleDateString()}"`)
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `public-records-${new Date().getTime()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const isFormValid = userInfo.firstName && userInfo.lastName && userInfo.email;
  const completionRate = filteredWebsites.length > 0 
    ? Math.round((completed.size / filteredWebsites.length) * 100)
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block px-8 py-4 bg-slate-800/50 rounded-2xl border border-slate-700">
            <p className="text-white mb-4">Loading 2,300+ Public Records Sites...</p>
            <div className="w-48 h-1 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-400 to-green-400 animate-pulse" style={{width: '60%'}}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Syne:wght@400;700;800&display=swap');
        * { font-family: 'JetBrains Mono', monospace; }
        .heading { font-family: 'Syne', sans-serif; font-weight: 800; letter-spacing: -0.02em; }
        .form-input { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); transition: all 0.3s; }
        .form-input:focus { background: rgba(255,255,255,0.08); border-color: rgba(100,200,255,0.5); box-shadow: 0 0 20px rgba(100,200,255,0.1); }
        .site-card { transition: all 0.3s; border: 1px solid rgba(255,255,255,0.1); }
        .site-card:hover { border-color: rgba(100,200,255,0.3); background: rgba(255,255,255,0.02); }
        .site-card.completed { background: rgba(34,197,94,0.05); border-color: rgba(34,197,94,0.3); }
        .category-btn { transition: all 0.3s; }
        .category-btn.active { background: rgba(100,200,255,0.3); border-color: rgba(100,200,255,0.5); }
        .scroll-smooth { scroll-behavior: smooth; }
      `}</style>

      <div className="flex h-screen">
        {/* Left Panel */}
        <div className="w-96 bg-slate-950 border-r border-slate-700 overflow-y-auto">
          <div className="p-8 sticky top-0 bg-slate-950 z-10 border-b border-slate-700">
            <h1 className="heading text-3xl text-white mb-2">Records Bot</h1>
            <p className="text-slate-400 text-sm mb-2">2,300+ Public Records</p>
            <p className="text-xs text-slate-500">{categories.length} Categories</p>
          </div>

          <div className="p-8">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase">First Name</label>
                <input type="text" value={userInfo.firstName} onChange={(e) => handleInputChange('firstName', e.target.value)} className="w-full px-4 py-3 form-input text-white rounded-lg outline-none" placeholder="John" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase">Last Name</label>
                <input type="text" value={userInfo.lastName} onChange={(e) => handleInputChange('lastName', e.target.value)} className="w-full px-4 py-3 form-input text-white rounded-lg outline-none" placeholder="Doe" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase">Email</label>
                <input type="email" value={userInfo.email} onChange={(e) => handleInputChange('email', e.target.value)} className="w-full px-4 py-3 form-input text-white rounded-lg outline-none" placeholder="john@example.com" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase">Phone</label>
                <input type="tel" value={userInfo.phone} onChange={(e) => handleInputChange('phone', e.target.value)} className="w-full px-4 py-3 form-input text-white rounded-lg outline-none" placeholder="(555) 123-4567" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase">Address</label>
                <input type="text" value={userInfo.address} onChange={(e) => handleInputChange('address', e.target.value)} className="w-full px-4 py-3 form-input text-white rounded-lg outline-none" placeholder="123 Main St" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase">City</label>
                  <input type="text" value={userInfo.city} onChange={(e) => handleInputChange('city', e.target.value)} className="w-full px-4 py-3 form-input text-white rounded-lg outline-none" placeholder="Springfield" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase">State</label>
                  <input type="text" value={userInfo.state} onChange={(e) => handleInputChange('state', e.target.value)} className="w-full px-4 py-3 form-input text-white rounded-lg outline-none" placeholder="IL" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase">Zip Code</label>
                <input type="text" value={userInfo.zipCode} onChange={(e) => handleInputChange('zipCode', e.target.value)} className="w-full px-4 py-3 form-input text-white rounded-lg outline-none" placeholder="62701" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase">Date of Birth</label>
                <input type="date" value={userInfo.dateOfBirth} onChange={(e) => handleInputChange('dateOfBirth', e.target.value)} className="w-full px-4 py-3 form-input text-white rounded-lg outline-none" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase">SSN</label>
                <div className="relative">
                  <input type={showSSN ? 'text' : 'password'} value={userInfo.ssn} onChange={(e) => handleInputChange('ssn', e.target.value)} className="w-full px-4 py-3 form-input text-white rounded-lg outline-none pr-12" placeholder="XXX-XX-XXXX" />
                  <button onClick={() => setShowSSN(!showSSN)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                    {showSSN ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-700">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-semibold text-slate-300 uppercase">Completion</span>
                  <span className="text-sm font-bold text-cyan-400">{completionRate}%</span>
                </div>
                <div className="bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div style={{ width: `${completionRate}%` }} className="bg-gradient-to-r from-cyan-400 to-green-400 h-full transition-all duration-300"></div>
                </div>
                <p className="text-xs text-slate-400 mt-2">{completed.size} / {filteredWebsites.length} completed</p>
              </div>

              {completed.size > 0 && (
                <button
                  onClick={downloadCompleted}
                  className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-cyan-500/20 to-green-500/20 border border-cyan-500/50 text-cyan-400 rounded-lg hover:border-cyan-500 transition flex items-center justify-center gap-2 font-semibold"
                >
                  <Download size={18} />
                  Download ({completed.size})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="border-b border-slate-700 bg-slate-950/50 backdrop-blur p-6">
            <div className="max-w-7xl mx-auto space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                  <input
                    type="text"
                    placeholder="Search 2,300+ records..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full pl-12 pr-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 outline-none focus:border-cyan-500"
                  />
                </div>
                <button
                  onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                  className={`px-4 py-3 rounded-lg border transition flex items-center gap-2 whitespace-nowrap ${
                    showFavoritesOnly
                      ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400'
                      : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <Star size={18} />
                  {favorites.size > 0 && <span className="text-sm">{favorites.size}</span>}
                </button>
              </div>

              {/* Categories */}
              <div className="overflow-x-auto pb-2">
                <div className="flex gap-2 min-w-min">
                  {categories.slice(0, 12).map(cat => (
                    <button
                      key={cat}
                      onClick={() => toggleCategory(cat)}
                      className={`px-3 py-2 rounded-full text-xs whitespace-nowrap border category-btn ${
                        selectedCategories.has(cat)
                          ? 'active'
                          : 'bg-slate-800/30 border-slate-700 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {cat.split(' &')[0]}
                    </button>
                  ))}
                  {categories.length > 12 && (
                    <button className="px-3 py-2 rounded-full text-xs border border-slate-700 text-slate-400 hover:border-slate-600">
                      +{categories.length - 12} more
                    </button>
                  )}
                </div>
              </div>

              <p className="text-sm text-slate-400">
                Showing <span className="font-bold text-cyan-400">{filteredWebsites.length}</span> records {selectedCategories.size > 0 && `(${selectedCategories.size} categories)`}
              </p>
            </div>
          </div>

          {/* Content Grid */}
          <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
            <div className="max-w-7xl mx-auto">
              {filteredWebsites.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-slate-400 mb-2">No records found</p>
                  <p className="text-slate-500 text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                    {paginatedWebsites.map(site => (
                      <div key={site.id} className={`site-card rounded-xl p-5 backdrop-blur-sm ${completed.has(site.id) ? 'completed' : ''}`}>
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h3 className="heading text-sm text-white mb-1 line-clamp-2">{site.name}</h3>
                            <p className="text-xs text-slate-400">{site.category}</p>
                          </div>
                          <button
                            onClick={() => toggleFavorite(site.id)}
                            className={`p-2 rounded-lg transition flex-shrink-0 ${
                              favorites.has(site.id)
                                ? 'text-yellow-400'
                                : 'text-slate-500 hover:text-yellow-400'
                            }`}
                          >
                            <Star size={16} fill={favorites.has(site.id) ? 'currentColor' : 'none'} />
                          </button>
                        </div>

                        {isFormValid && (
                          <div className="space-y-1 mb-4 text-xs">
                            {site.fields.slice(0, 2).map(field => (
                              <div key={field}>
                                <p className="text-slate-500 uppercase tracking-wide">{field}</p>
                                <p className="text-slate-200 font-semibold truncate">{userInfo[field] || '—'}</p>
                              </div>
                            ))}
                            {site.fields.length > 2 && (
                              <p className="text-slate-500">+{site.fields.length - 2} more</p>
                            )}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <button
                            onClick={() => copyFormData(site.id)}
                            disabled={!isFormValid}
                            className={`flex-1 py-2 rounded-lg transition text-xs font-semibold flex items-center justify-center gap-1 ${
                              !isFormValid
                                ? 'opacity-30 cursor-not-allowed'
                                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                            }`}
                          >
                            {copiedId === site.id ? (
                              <>
                                <Check size={14} className="text-green-400" />
                              </>
                            ) : (
                              <>
                                <Copy size={14} />
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => toggleComplete(site.id)}
                            className={`flex-1 py-2 rounded-lg font-semibold text-xs transition ${
                              completed.has(site.id)
                                ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                            }`}
                          >
                            {completed.has(site.id) ? '✓' : 'Mark'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-400">
                        Page {currentPage} of {totalPages} • {filteredWebsites.length} total
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                          disabled={currentPage === 1}
                          className="px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-slate-300 disabled:opacity-30 hover:border-slate-600 text-sm"
                        >
                          ← Previous
                        </button>
                        <div className="flex items-center gap-2 px-4">
                          {Array.from({length: Math.min(5, totalPages)}, (_, i) => {
                            const page = currentPage - 2 + i;
                            if (page < 1 || page > totalPages) return null;
                            return (
                              <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`w-8 h-8 rounded text-xs font-semibold transition ${
                                  page === currentPage
                                    ? 'bg-cyan-500/30 border border-cyan-500/50 text-cyan-400'
                                    : 'border border-slate-700 text-slate-300 hover:border-slate-600'
                                }`}
                              >
                                {page}
                              </button>
                            );
                          })}
                        </div>
                        <button
                          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                          disabled={currentPage === totalPages}
                          className="px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-slate-300 disabled:opacity-30 hover:border-slate-600 text-sm"
                        >
                          Next →
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicRecordsBotUltimate;
