import React from 'react';

export default function PhotosLoading() {
  return (
    <div style={{ minHeight: '100vh', background: '#f8faf8', padding: '32px 16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 28 }}>
          <div style={{ width: 180, height: 36, borderRadius: 999, background: '#e5e7eb' }} />
          <div style={{ width: 150, height: 32, borderRadius: 999, background: '#e5e7eb' }} />
        </div>
        <div style={{ background: '#ffffff', borderRadius: 20, padding: '28px 24px', border: '1px solid #e5e7eb', marginBottom: 28, textAlign: 'center' }}>
          <div style={{ width: 280, height: 32, borderRadius: 8, background: '#e5e7eb', margin: '0 auto 10px' }} />
          <div style={{ width: 200, height: 18, borderRadius: 6, background: '#f3f4f6', margin: '0 auto' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 20 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ background: '#ffffff', borderRadius: 16, overflow: 'hidden', border: '1px solid #e5e7eb' }}>
              <div style={{ width: '100%', height: 220, background: '#e5e7eb' }} />
              <div style={{ padding: '12px 14px' }}>
                <div style={{ width: '70%', height: 16, borderRadius: 4, background: '#e5e7eb', marginBottom: 10 }} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ flex: 1, height: 30, borderRadius: 8, background: '#f3f4f6' }} />
                  <div style={{ flex: 1, height: 30, borderRadius: 8, background: '#e5e7eb' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
