'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface PhotoItem {
  id: string;
  url: string;
  caption?: string | null;
  createdAt?: string;
}

export function PublicPhotosClient({
  websiteTitle,
  childName,
  themeSlug,
  backHref,
  photos,
}: {
  websiteTitle: string;
  childName: string;
  themeSlug: string;
  backHref: string;
  photos: PhotoItem[];
}) {
  const isBarbie = /barbie|princess/i.test(themeSlug);
  const accent = isBarbie ? '#d81b60' : '#2e7d32';
  const accentDark = isBarbie ? '#ad1457' : '#1b5e20';
  const pageBg = isBarbie
    ? 'linear-gradient(180deg, #fff5f8 0%, #ffffff 100%)'
    : 'linear-gradient(180deg, #f3f8f2 0%, #ffffff 100%)';
  const cardBorder = isBarbie ? 'rgba(216,27,96,0.18)' : 'rgba(46,125,50,0.18)';

  const [selected, setSelected] = useState<PhotoItem | null>(null);

  return (
    <div style={{ minHeight: '100vh', background: pageBg, padding: '32px 16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        {/* Header Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <Link
            href={backHref}
            style={{
              textDecoration: 'none',
              color: accentDark,
              fontWeight: 700,
              fontSize: 14,
              padding: '8px 16px',
              borderRadius: 999,
              border: `1px solid ${cardBorder}`,
              background: '#ffffff',
            }}
          >
            ← Back to {websiteTitle}
          </Link>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: '#ffffff',
              background: accent,
              padding: '6px 14px',
              borderRadius: 999,
            }}
          >
            {isBarbie ? '👑 Royal Photo Album' : '🐼 Bamboo Photo Album'}
          </span>
        </div>

        {/* Hero Title */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 20,
            padding: '28px 24px',
            border: `1px solid ${cardBorder}`,
            boxShadow: '0 10px 30px rgba(0,0,0,0.04)',
            marginBottom: 28,
            textAlign: 'center',
          }}
        >
          <h1 style={{ margin: '0 0 8px', fontSize: 30, fontWeight: 800, color: accentDark }}>
            {childName}&apos;s Celebration Photos
          </h1>
          <p style={{ margin: 0, color: '#4b5563', fontSize: 15 }}>
            {photos.length} {photos.length === 1 ? 'photo' : 'photos'} captured from {websiteTitle}
          </p>
        </div>

        {/* Photos Grid */}
        {photos.length === 0 ? (
          <div
            style={{
              background: '#ffffff',
              borderRadius: 18,
              padding: '56px 20px',
              textAlign: 'center',
              border: `1px dashed ${cardBorder}`,
              color: '#6b7280',
              fontSize: 15,
            }}
          >
            No celebration photos have been uploaded yet. Check back soon!
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 20 }}>
            {photos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setSelected(photo)}
                style={{
                  background: '#ffffff',
                  borderRadius: 16,
                  overflow: 'hidden',
                  border: `1px solid ${cardBorder}`,
                  boxShadow: '0 6px 18px rgba(0,0,0,0.05)',
                  cursor: 'pointer',
                  transition: 'transform 0.2s ease',
                }}
              >
                {/\.(mp4|webm|mov|m4v)(\?|$)/i.test(photo.url) || /\.(mp4|webm|mov|m4v)$/i.test(photo.caption || '') ? (
                  <video
                    src={photo.url}
                    controls
                    style={{ width: '100%', height: 220, objectFit: 'cover', display: 'block', background: '#000' }}
                  />
                ) : (
                  <img
                    src={photo.url}
                    alt={photo.caption || 'Celebration photo'}
                    style={{ width: '100%', height: 220, objectFit: 'cover', display: 'block' }}
                  />
                )}
                <div style={{ padding: '12px 14px' }}>
                  {photo.caption && (
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 10, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {photo.caption}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(photo);
                      }}
                      style={{
                        flex: 1,
                        background: '#ffffff',
                        color: accentDark,
                        border: `1px solid ${cardBorder}`,
                        borderRadius: 8,
                        padding: '6px 10px',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      👁 View
                    </button>
                    <a
                      href={photo.url}
                      download={photo.caption || 'celebration-media'}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        flex: 1,
                        textAlign: 'center',
                        textDecoration: 'none',
                        background: accent,
                        color: '#ffffff',
                        borderRadius: 8,
                        padding: '6px 10px',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      ⬇ Download
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            zIndex: 9999,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: 18,
              overflow: 'hidden',
              maxWidth: 760,
              width: '100%',
              boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
            }}
          >
            {/\.(mp4|webm|mov|m4v)(\?|$)/i.test(selected.url) || /\.(mp4|webm|mov|m4v)$/i.test(selected.caption || '') ? (
              <video
                src={selected.url}
                controls
                autoPlay
                style={{ width: '100%', maxHeight: '75vh', objectFit: 'contain', background: '#111827', display: 'block' }}
              />
            ) : (
              <img
                src={selected.url}
                alt={selected.caption || 'Photo'}
                style={{ width: '100%', maxHeight: '75vh', objectFit: 'contain', background: '#111827', display: 'block' }}
              />
            )}
            <div style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>
                {selected.caption || 'Celebration Photo'}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <a
                  href={selected.url}
                  download={selected.caption || 'celebration-media'}
                  style={{
                    textDecoration: 'none',
                    background: '#ffffff',
                    color: accentDark,
                    border: `1px solid ${cardBorder}`,
                    borderRadius: 8,
                    padding: '6px 14px',
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  ⬇ Download
                </a>
                <button
                  onClick={() => setSelected(null)}
                  style={{
                    background: accent,
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: 8,
                    padding: '6px 14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
