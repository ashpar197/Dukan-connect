import React, { useState } from 'react';

export default function ShopProfileView({ shop, onSaveProfile, onBack }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    shopName: shop.shopName,
    ownerName: shop.ownerName,
    ownerContact: shop.ownerContact,
    address: shop.address,
    category: shop.category || 'Grocery',
  });
  const [savedBanner, setSavedBanner] = useState(false);

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSavedBanner(false);
  }

  function handleSave(e) {
    e.preventDefault();
    onSaveProfile(formData);
    setIsEditing(false);
    setSavedBanner(true);
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '720px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ margin: 0, color: '#097C87' }}>Shop Profile</h2>
        <button
          type="button"
          onClick={onBack}
          style={{
            backgroundColor: '#e5e7eb',
            color: '#111827',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 14px',
            cursor: 'pointer',
          }}
        >
          Back to Dashboard
        </button>
      </div>

      <form
        onSubmit={handleSave}
        style={{
          border: '1px solid #A1CCA6',
          borderRadius: '12px',
          padding: '20px',
          backgroundColor: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span
            style={{
              backgroundColor: '#dcfce7',
              color: '#166534',
              padding: '5px 12px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            {shop.verified ? 'VERIFIED SHOP (DEMO)' : 'UNVERIFIED (DEMO)'}
          </span>

          {!isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              style={{
                backgroundColor: '#F9D779',
                color: '#111827',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Edit Profile
            </button>
          )}
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Shop Name</label>
          <input
            type="text"
            disabled={!isEditing}
            value={formData.shopName}
            onChange={(e) => handleChange('shopName', e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxSizing: 'border-box',
              backgroundColor: isEditing ? '#ffffff' : '#f9fafb',
            }}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Owner Name</label>
          <input
            type="text"
            disabled={!isEditing}
            value={formData.ownerName}
            onChange={(e) => handleChange('ownerName', e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxSizing: 'border-box',
              backgroundColor: isEditing ? '#ffffff' : '#f9fafb',
            }}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Owner Contact</label>
          <input
            type="text"
            disabled={!isEditing}
            value={formData.ownerContact}
            onChange={(e) => handleChange('ownerContact', e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxSizing: 'border-box',
              backgroundColor: isEditing ? '#ffffff' : '#f9fafb',
            }}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Shop Address</label>
          <input
            type="text"
            disabled={!isEditing}
            value={formData.address}
            onChange={(e) => handleChange('address', e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxSizing: 'border-box',
              backgroundColor: isEditing ? '#ffffff' : '#f9fafb',
            }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Shop Category</label>
          <select
            disabled={!isEditing}
            value={formData.category}
            onChange={(e) => handleChange('category', e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxSizing: 'border-box',
              backgroundColor: isEditing ? '#ffffff' : '#f9fafb',
            }}
          >
            <option value="Grocery">Grocery</option>
            <option value="Dairy">Dairy</option>
            <option value="Bakery & Sweets">Bakery & Sweets</option>
            <option value="Vegetables & Fruits">Vegetables & Fruits</option>
            <option value="Hardware & Electrical">Hardware & Electrical</option>
          </select>
        </div>

        {isEditing && (
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="submit"
              style={{
                backgroundColor: '#097C87',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 18px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Save Profile
            </button>
            <button
              type="button"
              onClick={() => {
                setFormData({
                  shopName: shop.shopName,
                  ownerName: shop.ownerName,
                  ownerContact: shop.ownerContact,
                  address: shop.address,
                  category: shop.category || 'Grocery',
                });
                setIsEditing(false);
              }}
              style={{
                backgroundColor: '#e5e7eb',
                color: '#111827',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 18px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        )}

        {savedBanner && (
          <p style={{ marginTop: '14px', color: '#065f46', fontWeight: 600 }}>
            Profile updated in this session.
          </p>
        )}
      </form>
    </div>
  );
}
