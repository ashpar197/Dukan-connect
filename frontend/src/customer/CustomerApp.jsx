import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  POPULAR_ITEMS,
  PUNE_LOCALITIES,
  SAMPLE_PRODUCTS,
  SAMPLE_SHOPS,
  formatINR,
} from './data/puneCatalog';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/products';

function normalizeAvailability(rawAvailability, quantity) {
  if (typeof rawAvailability === 'string') {
    const normalized = rawAvailability.trim().toUpperCase();
    if (normalized === 'IN STOCK' || normalized === 'AVAILABLE') {
      return 'IN STOCK';
    }
    if (normalized === 'OUT OF STOCK' || normalized === 'UNAVAILABLE') {
      return 'OUT OF STOCK';
    }
  }
  if (typeof rawAvailability === 'boolean') {
    return rawAvailability ? 'IN STOCK' : 'OUT OF STOCK';
  }
  if (typeof quantity === 'number') {
    return quantity > 0 ? 'IN STOCK' : 'OUT OF STOCK';
  }
  return 'IN STOCK';
}

function inferLocalityFromAddress(address = '') {
  const lower = address.toLowerCase();
  if (lower.includes('kothrud')) return 'Kothrud';
  if (lower.includes('karve')) return 'Karve Nagar';
  if (lower.includes('deccan')) return 'Deccan Gymkhana';
  if (lower.includes('fc road') || lower.includes('fergusson')) return 'FC Road';
  return 'Kothrud';
}

function normalizeCatalogPayload(payload) {
  const rawProducts = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.products)
      ? payload.products
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

  if (rawProducts.length === 0) {
    return null;
  }

  const shopsById = new Map(SAMPLE_SHOPS.map((shop) => [shop.shopId, shop]));
  if (Array.isArray(payload?.shops)) {
    payload.shops.forEach((shop) => {
      if (shop?.shopId) {
        shopsById.set(shop.shopId, {
          ...shopsById.get(shop.shopId),
          ...shop,
          locality: shop.locality || inferLocalityFromAddress(shop.address),
          distance: shop.distance || 'Near Metro',
          lastUpdated: shop.lastUpdated || shop.updatedAt || 'Just now',
        });
      }
    });
  }

  const normalizedProducts = rawProducts.map((item, idx) => {
    const shopId = item.shopId || SAMPLE_SHOPS[0].shopId;
    if (!shopsById.has(shopId) && item.shopName) {
      shopsById.set(shopId, {
        shopId,
        shopName: item.shopName,
        ownerName: item.ownerName || 'Local Shopkeeper',
        ownerContact: item.ownerContact || 'Available at counter',
        address: item.address || 'Pune Metro Corridor',
        locality: item.locality || inferLocalityFromAddress(item.address),
        distance: item.distance || 'Nearby',
        hours: item.hours || '7:00 AM – 10:00 PM',
        isOpen: typeof item.isOpen === 'boolean' ? item.isOpen : true,
        verified: Boolean(item.verified),
        updatedAt: item.updatedAt || 'Just now',
        lastUpdated: item.lastUpdated || item.updatedAt || 'Just now',
      });
    }

    const numericPrice = Number(item.price);
    return {
      productId: item.productId || item._id || `api-prod-${idx}`,
      shopId,
      productName: item.productName || item.name || 'Daily Essential',
      category: item.category || 'Grocery',
      price: Number.isFinite(numericPrice) && numericPrice > 0 ? numericPrice : 50,
      unit: item.unit || 'pack',
      availability: normalizeAvailability(item.availability, item.quantity),
      quantity:
        typeof item.quantity === 'number'
          ? `${item.quantity} left`
          : item.quantity || 'Standard pack',
      updatedAt: item.updatedAt || item.lastUpdated || 'Just now',
      lastUpdated: item.lastUpdated || item.updatedAt || 'Just now',
      expiresAt: item.expiresAt || 'Check at counter',
    };
  });

  return {
    shops: Array.from(shopsById.values()),
    products: normalizedProducts,
  };
}

async function fetchCatalogData(signal) {
  try {
    const response = await fetch(API_URL, { signal });
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }
    const payload = await response.json();
    const normalized = normalizeCatalogPayload(payload);
    if (!normalized) {
      throw new Error('API returned empty catalog');
    }
    return {
      aborted: false,
      shops: normalized.shops,
      products: normalized.products,
      dataSource: 'live',
      statusMessage: 'Connected to live Dukan Connect stock updates.',
    };
  } catch (error) {
    if (error?.name === 'AbortError') {
      return { aborted: true };
    }
    return {
      aborted: false,
      shops: SAMPLE_SHOPS,
      products: SAMPLE_PRODUCTS,
      dataSource: 'fallback',
      statusMessage:
        'Offline / Demo Mode active — showing verified Pune sample catalog (live server unavailable).',
    };
  }
}

export default function CustomerApp({ onSwitchToShopkeeper }) {
  const [shops, setShops] = useState(SAMPLE_SHOPS);
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);
  const [dataSource, setDataSource] = useState('loading'); // 'loading' | 'live' | 'fallback'
  const [statusMessage, setStatusMessage] = useState('Checking live Pune shop stock...');

  const [selectedLocality, setSelectedLocality] = useState(PUNE_LOCALITIES[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'instock' | 'open'
  const [selectedShopId, setSelectedShopId] = useState(null);

  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');
  const recognitionRef = useRef(null);

  const [restockRequests, setRestockRequests] = useState({});
  const [restockConfirmation, setRestockConfirmation] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    fetchCatalogData(controller.signal).then((result) => {
      if (result.aborted) return;
      setShops(result.shops);
      setProducts(result.products);
      setDataSource(result.dataSource);
      setStatusMessage(result.statusMessage);
    });

    return () => {
      controller.abort();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore cleanup stop errors on inactive recognition instances
        }
      }
    };
  }, []);

  async function handleRetrySync() {
    setDataSource('loading');
    setStatusMessage('Retrying live stock sync...');
    const result = await fetchCatalogData();
    if (result.aborted) return;
    setShops(result.shops);
    setProducts(result.products);
    setDataSource(result.dataSource);
    setStatusMessage(result.statusMessage);
  }

  function handleVoiceSearch() {
    const SpeechRecognitionApi =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognitionApi) {
      setVoiceNotice(
        'Voice search is not supported in this browser. Type an item like Paneer, Milk, or Strawberries in the search box.'
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      setVoiceNotice('Voice search stopped.');
      return;
    }

    try {
      const recognition = new SpeechRecognitionApi();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceNotice('Listening... say an item like "Paneer", "Milk", or "Rice".');
      };

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() || '';
        if (transcript) {
          setSearchQuery(transcript);
          setVoiceNotice(`Voice search matched: "${transcript}"`);
        } else {
          setVoiceNotice('Could not catch that clearly. Try speaking again or type your search.');
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setVoiceNotice('Microphone access was blocked. Please allow mic permission or type your search.');
        } else {
          setVoiceNotice('Voice search could not capture audio. Try typing your item above.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice('Voice search could not start in this browser. Please type your item above.');
    }
  }

  function handleChipClick(itemLabel) {
    setSearchQuery((prev) =>
      prev.trim().toLowerCase() === itemLabel.toLowerCase() ? '' : itemLabel
    );
  }

  function handleSelectShop(shopId) {
    setSelectedShopId((prev) => (prev === shopId ? null : shopId));
  }

  function handleRequestRestock(item, shop) {
    setRestockRequests((prev) => ({
      ...prev,
      [item.productId]: true,
    }));
    setRestockConfirmation(
      `Restock alert sent for "${item.productName}" at ${shop?.shopName || 'this shop'}. Shopkeeper notified of local demand.`
    );
  }

  function handleResetFilters() {
    setSearchQuery('');
    setSelectedLocality(PUNE_LOCALITIES[0]);
    setStockFilter('all');
    setSelectedShopId(null);
  }

  const shopsMap = useMemo(() => {
    const map = new Map();
    shops.forEach((shop) => map.set(shop.shopId, shop));
    return map;
  }, [shops]);

  const localityShops = useMemo(() => {
    if (selectedLocality === PUNE_LOCALITIES[0]) {
      return shops;
    }
    return shops.filter((shop) => shop.locality === selectedLocality);
  }, [shops, selectedLocality]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return products
      .map((product) => ({
        ...product,
        shop: shopsMap.get(product.shopId) || null,
      }))
      .filter((entry) => {
        const shop = entry.shop;
        if (!shop) return false;

        if (selectedLocality !== PUNE_LOCALITIES[0] && shop.locality !== selectedLocality) {
          return false;
        }

        if (selectedShopId && shop.shopId !== selectedShopId) {
          return false;
        }

        if (stockFilter === 'instock' && entry.availability !== 'IN STOCK') {
          return false;
        }

        if (stockFilter === 'open' && !shop.isOpen) {
          return false;
        }

        if (!query) return true;

        const haystack = [
          entry.productName,
          entry.category,
          shop.shopName,
          shop.address,
          shop.locality,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return haystack.includes(query);
      });
  }, [products, shopsMap, selectedLocality, selectedShopId, stockFilter, searchQuery]);

  const selectedShop = selectedShopId ? shopsMap.get(selectedShopId) : null;
  const requestedCount = Object.keys(restockRequests).length;

  return (
    <div className="dc-customer-root">
      <header className="dc-header">
        <div className="dc-header-inner">
          <div className="dc-brand">
            <div className="dc-logo-badge" aria-hidden="true">
              DC
            </div>
            <div>
              <div className="dc-brand-title-row">
                <h1 className="dc-brand-title">Dukan Connect</h1>
                <span className="dc-tagline-pill">Check Before You Go.</span>
              </div>
              <p className="dc-marathi-tagline">जोड माणसांची, वाढ व्यवसायांची · Pune Hyperlocal Stock</p>
            </div>
          </div>

          <div className="dc-header-actions">
            <span
              className={`dc-sync-pill ${dataSource === 'live' ? 'live' : 'demo'}`}
              aria-live="polite"
            >
              <span className="dc-sync-dot" aria-hidden="true" />
              {dataSource === 'live'
                ? 'Live API Synced'
                : dataSource === 'loading'
                  ? 'Syncing...'
                  : 'Pune Demo Catalog'}
            </span>

            {onSwitchToShopkeeper && (
              <button
                type="button"
                className="dc-portal-btn"
                onClick={onSwitchToShopkeeper}
              >
                Shopkeeper Portal
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="dc-main">
        <section className="dc-hero-card" aria-label="Search neighbourhood inventory">
          <div className="dc-hero-top">
            <div>
              <h2 className="dc-hero-heading">Find fresh stock near your Pune Metro stop</h2>
              <p className="dc-hero-sub">
                Verify real-time shelf availability before stepping out to your neighbourhood kirana or dairy.
              </p>
            </div>
          </div>

          <div className="dc-search-controls">
            <select
              aria-label="Select Pune locality"
              className="dc-select"
              value={selectedLocality}
              onChange={(e) => {
                setSelectedLocality(e.target.value);
                setSelectedShopId(null);
              }}
            >
              {PUNE_LOCALITIES.map((locality) => (
                <option key={locality} value={locality}>
                  {locality}
                </option>
              ))}
            </select>

            <div className="dc-search-input-wrap">
              <input
                type="search"
                aria-label="Search products or shops"
                className="dc-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Paneer, Milk, Rice, Strawberries, or shop name..."
              />
              {searchQuery && (
                <button
                  type="button"
                  className="dc-clear-btn"
                  onClick={() => setSearchQuery('')}
                >
                  Clear
                </button>
              )}
            </div>

            <button
              type="button"
              className={`dc-voice-btn ${isListening ? 'listening' : ''}`}
              onClick={handleVoiceSearch}
              aria-pressed={isListening}
            >
              <span aria-hidden="true">{isListening ? '●' : '🎙️'}</span>
              {isListening ? 'Listening...' : 'Voice Search'}
            </button>
          </div>

          {voiceNotice && (
            <div className="dc-voice-feedback" role="status" aria-live="polite">
              {voiceNotice}
            </div>
          )}

          <div className="dc-chips-row">
            <span className="dc-chips-label">Popular in Pune:</span>
            {POPULAR_ITEMS.map((item) => {
              const isActive = searchQuery.trim().toLowerCase() === item.toLowerCase();
              return (
                <button
                  key={item}
                  type="button"
                  className={`dc-chip ${isActive ? 'active' : ''}`}
                  onClick={() => handleChipClick(item)}
                  aria-pressed={isActive}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </section>

        <div
          className={`dc-status-banner ${dataSource === 'live' ? 'live' : 'demo'}`}
          role="status"
          aria-live="polite"
        >
          <span>{statusMessage}</span>
          {dataSource === 'fallback' && (
            <button type="button" className="dc-retry-btn" onClick={handleRetrySync}>
              Retry Live Sync
            </button>
          )}
        </div>

        {restockConfirmation && (
          <div className="dc-status-banner toast" role="status" aria-live="polite">
            <span>
              <strong>Demand Alert Recorded ({requestedCount}):</strong> {restockConfirmation}
            </span>
            <button
              type="button"
              className="dc-retry-btn"
              onClick={() => setRestockConfirmation('')}
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="dc-content-grid">
          <section aria-label="Product availability results">
            <div className="dc-section-header">
              <div>
                <h2 className="dc-section-title">
                  {selectedShop ? `Stock at ${selectedShop.shopName}` : 'Live Shelf Availability'}
                </h2>
                <div className="dc-section-meta">
                  {filteredProducts.length} item{filteredProducts.length === 1 ? '' : 's'} in{' '}
                  {selectedLocality}
                  {selectedShop && (
                    <>
                      {' · '}
                      <button
                        type="button"
                        className="dc-retry-btn"
                        onClick={() => setSelectedShopId(null)}
                      >
                        Show all shops
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="dc-filter-pills" role="group" aria-label="Filter items">
                {[
                  { id: 'all', label: 'All Items' },
                  { id: 'instock', label: 'In Stock Only' },
                  { id: 'open', label: 'Open Shops' },
                ].map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    className={`dc-filter-pill ${stockFilter === filter.id ? 'active' : ''}`}
                    onClick={() => setStockFilter(filter.id)}
                    aria-pressed={stockFilter === filter.id}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="dc-empty-state">
                <h3 className="dc-empty-title">No matching items found</h3>
                <p>
                  We could not find &ldquo;{searchQuery || 'selected items'}&rdquo; in{' '}
                  <strong>{selectedLocality}</strong> with the current filters. Try switching to{' '}
                  <strong>All Pune (Near Metro)</strong> or clearing your search.
                </p>
                <button type="button" className="dc-empty-btn" onClick={handleResetFilters}>
                  Reset Search &amp; Filters
                </button>
              </div>
            ) : (
              <div className="dc-products-list">
                {filteredProducts.map((item) => {
                  const isInStock = item.availability === 'IN STOCK';
                  const isRequested = Boolean(restockRequests[item.productId]);
                  const shop = item.shop;

                  return (
                    <article
                      key={item.productId}
                      className={`dc-product-card ${isInStock ? 'in-stock' : 'out-of-stock'}`}
                    >
                      <div className="dc-product-top">
                        <div>
                          <h3 className="dc-product-name">{item.productName}</h3>
                          <div className="dc-product-sub">
                            <span className="dc-qty-hint">{item.quantity}</span>
                            <span>·</span>
                            <span>{item.category}</span>
                            {item.expiresAt && (
                              <>
                                <span>·</span>
                                <span>Note: {item.expiresAt}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="dc-price-block">
                          <div className="dc-price">{formatINR(item.price)}</div>
                          <div className="dc-unit">per {item.unit}</div>
                        </div>
                      </div>

                      <div className="dc-badges-row">
                        <span className={`dc-badge ${isInStock ? 'in-stock' : 'out-of-stock'}`}>
                          {isInStock ? 'IN STOCK' : 'OUT OF STOCK'}
                        </span>
                        <span className={`dc-badge ${shop.isOpen ? 'shop-open' : 'shop-closed'}`}>
                          {shop.isOpen ? 'OPEN NOW' : 'CLOSED'}
                        </span>
                        {shop.verified && <span className="dc-badge verified">✓ Verified Shop</span>}
                      </div>

                      <div className="dc-product-footer">
                        <div className="dc-shop-meta">
                          <span className="dc-shop-name-inline">
                            {shop.shopName} · {shop.distance} away
                          </span>
                          <span>{shop.address}</span>
                          <span>
                            Updated {item.lastUpdated || item.updatedAt} · Owner: {shop.ownerName} (
                            {shop.ownerContact})
                          </span>
                        </div>

                        {!isInStock && (
                          <button
                            type="button"
                            className={`dc-restock-btn ${isRequested ? 'requested' : ''}`}
                            disabled={isRequested}
                            onClick={() => handleRequestRestock(item, shop)}
                          >
                            {isRequested ? 'Restock Requested ✓' : 'Request Restock'}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <aside className="dc-sidebar" aria-label="Nearby Pune shops and map">
            <section className="dc-card dc-map-card">
              <div className="dc-section-header" style={{ marginBottom: 0 }}>
                <h2 className="dc-section-title">Pune Metro Map Preview</h2>
                <span className="dc-section-meta">{selectedLocality}</span>
              </div>

              <div className="dc-map-canvas">
                <div className="dc-metro-line">
                  <span>Vanaz</span>
                  <span className="dc-metro-track" aria-hidden="true" />
                  <span>Deccan / FC Rd</span>
                </div>

                <div className="dc-map-pins" role="group" aria-label="Shop map pins">
                  {localityShops.map((shop) => {
                    const isSelected = selectedShopId === shop.shopId;
                    return (
                      <button
                        key={shop.shopId}
                        type="button"
                        className={`dc-map-pin ${isSelected ? 'selected' : ''} ${shop.isOpen ? 'open' : 'closed'}`}
                        onClick={() => handleSelectShop(shop.shopId)}
                        aria-pressed={isSelected}
                      >
                        <span className="dc-map-pin-dot" aria-hidden="true" />
                        <span>{shop.shopName.split(' ')[0]}</span>
                        <span>({shop.distance})</span>
                      </button>
                    );
                  })}
                </div>

                <div className="dc-map-note">
                  {selectedShop
                    ? `Pinned: ${selectedShop.shopName} — ${selectedShop.address}`
                    : 'Tap a shop pin to filter its shelves. Lightweight MVP map view (no external map SDK).'}
                </div>
              </div>
            </section>

            <section className="dc-card">
              <div className="dc-section-header" style={{ marginBottom: 0 }}>
                <h2 className="dc-section-title">Nearby Shops ({localityShops.length})</h2>
                <span className="dc-section-meta">Tap to filter</span>
              </div>

              <div className="dc-shops-list">
                {localityShops.map((shop) => {
                  const shopProducts = products.filter((p) => p.shopId === shop.shopId);
                  const inStockCount = shopProducts.filter(
                    (p) => p.availability === 'IN STOCK'
                  ).length;
                  const isSelected = selectedShopId === shop.shopId;

                  return (
                    <button
                      key={shop.shopId}
                      type="button"
                      className={`dc-shop-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleSelectShop(shop.shopId)}
                      aria-pressed={isSelected}
                    >
                      <div className="dc-shop-card-top">
                        <div>
                          <div className="dc-shop-title">{shop.shopName}</div>
                          <div className="dc-shop-address">{shop.address}</div>
                        </div>
                        <span className={`dc-badge ${shop.isOpen ? 'shop-open' : 'shop-closed'}`}>
                          {shop.isOpen ? 'OPEN' : 'CLOSED'}
                        </span>
                      </div>

                      <div className="dc-shop-stats">
                        <span>
                          {inStockCount}/{shopProducts.length} items in stock
                        </span>
                        <span>
                          {shop.distance} · {shop.hours}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
