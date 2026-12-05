import UdharLedgerView from './UdharLedgerView';
import React, { useState } from 'react';
import { INITIAL_SHOP, INITIAL_PRODUCTS } from './shopkeeperData';
import ShopkeeperDashboard from './ShopkeeperDashboard';
import UpdateStockView from './UpdateStockView';
import ViewStockView from './ViewStockView';
import ShopProfileView from './ShopProfileView';

export default function ShopkeeperApp({
  shop: externalShop,
  products: externalProducts,
  onUpdateShop,
  onUpdateProducts,
}) {
  const [isDemoLoggedIn, setIsDemoLoggedIn] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [localShop, setLocalShop] = useState(INITIAL_SHOP);
  const [localProducts, setLocalProducts] = useState(INITIAL_PRODUCTS);

  const shop = externalShop || localShop;
  const products = externalProducts || localProducts;

  function updateShopState(updater) {
    if (onUpdateShop) {
      onUpdateShop(updater);
    } else {
      setLocalShop((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    }
  }

  function updateProductsState(updater) {
    if (onUpdateProducts) {
      onUpdateProducts(updater);
    } else {
      setLocalProducts((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    }
  }

  function handleToggleShopStatus() {
    updateShopState((prev) => ({
      ...prev,
      isOpen: !prev.isOpen,
      updatedAt: 'Just now',
    }));
  }

  function handleConfirmStockUpdate({ productName, availability, quantity }) {
    updateProductsState((prev) => {
      const idx = prev.findIndex(
        (item) => item.productName.trim().toLowerCase() === productName.trim().toLowerCase()
      );
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          productName: productName.trim(),
          availability,
          quantity: quantity || copy[idx].quantity || 'Standard',
          updatedAt: 'Just now',
        };
        return copy;
      }
      return [
        {
          productId: `prod-${Date.now()}`,
          shopId: shop.shopId,
          productName: productName.trim(),
          availability,
          quantity: quantity || 'Standard',
          updatedAt: 'Just now',
        },
        ...prev,
      ];
    });
  }

  function handleQuickToggleAvailability(productId) {
    updateProductsState((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? {
              ...item,
              availability: item.availability === 'In Stock' ? 'Out of Stock' : 'In Stock',
              updatedAt: 'Just now',
            }
          : item
      )
    );
  }

  function handleSaveProfile(updatedFields) {
    updateShopState((prev) => ({
      ...prev,
      ...updatedFields,
      updatedAt: 'Just now',
    }));
  }

  if (!isDemoLoggedIn) {
    return (
      <div style={{ padding: '24px', fontFamily: 'sans-serif', maxWidth: '480px', margin: '24px auto' }}>
        <div
          style={{
            border: '1px solid #A1CCA6',
            borderRadius: '12px',
            padding: '24px',
            backgroundColor: '#ffffff',
          }}
        >
          <p style={{ margin: '0 0 6px', fontSize: '12px', fontWeight: 700, color: '#097C87' }}>
            DUKAN CONNECT  SHOPKEEPER PORTAL
          </p>
          <h2 style={{ margin: '0 0 8px' }}>Shopkeeper Sign In</h2>
          <p style={{ margin: '0 0 18px', fontSize: '14px', color: '#4b5563' }}>
            Signed in as <strong>{shop.shopName}</strong> ({shop.ownerName}). No real OTP required.
          </p>
          <button
            type="button"
            onClick={() => setIsDemoLoggedIn(true)}
            style={{
              width: '100%',
              backgroundColor: '#097C87',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '12px 16px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Enter Shopkeeper Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'sans-serif', backgroundColor: '#f9fafb', minHeight: '100vh' }}>
      <header
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e5e7eb',
          padding: '12px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div>
          <strong style={{ color: '#097C87', fontSize: '18px' }}>Dukan Connect</strong>
          <span style={{ marginLeft: '10px', fontSize: '12px', color: '#4b5563' }}>
            Check Before You Go. • जोड माणसांची, वाढ व्यवसायांची
          </span>
        </div>

        <nav style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'update', label: 'Update Stock' },
            { id: 'view', label: 'View Stock' },
            { id: 'udhar', label: 'Udhar Ledger' },
    { id: 'profile', label: 'Shop Profile' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                backgroundColor: activeTab === tab.id ? '#097C87' : '#f3f4f6',
                color: activeTab === tab.id ? '#ffffff' : '#111827',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsDemoLoggedIn(false)}
            style={{
              backgroundColor: '#F9D779',
              color: '#111827',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Switch Account
          </button>
        </nav>
      </header>

      <main>
        {activeTab === 'dashboard' && (
          <ShopkeeperDashboard
            shop={shop}
            products={products}
            onToggleShopStatus={handleToggleShopStatus}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'update' && (
          <UpdateStockView
            onConfirmStockUpdate={handleConfirmStockUpdate}
            onBack={() => setActiveTab('dashboard')}
          />
        )}
        {activeTab === 'view' && (
          <ViewStockView
            products={products}
            onQuickToggleAvailability={handleQuickToggleAvailability}
            onBack={() => setActiveTab('dashboard')}
          />
        )}
        {activeTab === 'udhar' && <UdharLedgerView />}
        {activeTab === 'profile' && (
          <ShopProfileView
            shop={shop}
            onSaveProfile={handleSaveProfile}
            onBack={() => setActiveTab('dashboard')}
          />
        )}
      </main>
    </div>
  );
}

