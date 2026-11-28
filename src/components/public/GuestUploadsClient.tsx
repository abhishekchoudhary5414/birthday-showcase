'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface UploadedPhoto {
  id: string;
  url: string;
  caption?: string | null;
  uploadedBy?: string | null;
  createdAt?: string;
}

async function compressImage(file: File, maxDim = 1600, quality = 0.82): Promise<File> {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/')) {
      resolve(file);
      return;
    }
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
              type: 'image/jpeg',
            })
          );
        },
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export function GuestUploadsClient({
  websiteId,
  websiteTitle,
  childName,
  themeSlug,
  backHref,
  initialPhotos,
}: {
  websiteId: string;
  websiteTitle: string;
  childName: string;
  themeSlug: string;
  backHref: string;
  initialPhotos: UploadedPhoto[];
}) {
  const isBarbie = themeSlug === 'barbie-princess';
  const accent = isBarbie ? '#d81b60' : '#2e7d32';
  const accentDark = isBarbie ? '#ad1457' : '#1b5e20';
  const pageBg = isBarbie
    ? 'linear-gradient(180deg, #fff5f8 0%, #ffffff 100%)'
    : 'linear-gradient(180deg, #f3f8f2 0%, #ffffff 100%)';
  const cardBorder = isBarbie ? 'rgba(216,27,96,0.18)' : 'rgba(46,125,50,0.18)';

  const [photos, setPhotos] = useState<UploadedPhoto[]>(initialPhotos);
  const [guestName, setGuestName] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    setUploading(true);
    setStatusMsg('Compressing & uploading photo to Google Drive...');
    setErrorMsg('');

    try {
      const compressed = await compressImage(rawFile);
      const formData = new FormData();
      formData.append('file', compressed);
      formData.append('websiteId', websiteId);
      formData.append(
        'caption',
        caption.trim() || (guestName.trim() ? `Shared by ${guestName.trim()}` : 'Guest Photo')
      );

      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      setPhotos((prev) => [
        {
          id: data.media?.id || String(Date.now()),
          url: data.url,
          caption: caption.trim() || (guestName.trim() ? `Shared by ${guestName.trim()}` : 'Guest Photo'),
          uploadedBy: guestName.trim() || 'Guest',
        },
        ...prev,
      ]);
      setCaption('');
      setStatusMsg('Photo compressed and uploaded to Google Drive!');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed');
      setStatusMsg('');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: pageBg, padding: '32px 16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{ maxWidth: 1080, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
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
            {isBarbie ? '👑 Royal Memory Wall' : '🐼 Bamboo Memory Wall'}
          </span>
        </div>

        {/* Upload Card */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 20,
            padding: '28px 24px',
            border: `1px solid ${cardBorder}`,
            boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
            marginBottom: 32,
          }}
        >
          <h1 style={{ margin: '0 0 6px', fontSize: 26, fontWeight: 800, color: '#111827' }}>
            Share Your Photos with {childName}
          </h1>
          <p style={{ margin: '0 0 20px', color: '#4b5563', fontSize: 14 }}>
            Upload your favorite celebration moments. Photos are automatically compressed and saved safely to Google Drive.
          </p>

          {statusMsg && (
            <div style={{ padding: '10px 14px', borderRadius: 10, background: '#ecfdf5', color: '#065f46', fontSize: 13, fontWeight: 600, marginBottom: 16 }}>
              {statusMsg}
            </div>
          )}
          {errorMsg && (
            <div style={{ padding: '10px 14px', borderRadius: 10, background: '#fef2f2', color: '#991b1b', fontSize: 13, fontWeight: 600, marginBottom: 16 }}>
              {errorMsg}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 16 }}>
            <input
              type="text"
              placeholder="Your Name (optional)"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              style={{
                padding: '11px 14px',
                borderRadius: 10,
                border: '1px solid #d1d5db',
                fontSize: 14,
                outline: 'none',
              }}
            />
            <input
              type="text"
              placeholder="Photo Caption (optional)"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              style={{
                padding: '11px 14px',
                borderRadius: 10,
                border: '1px solid #d1d5db',
                fontSize: 14,
                outline: 'none',
              }}
            />
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: accent,
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 14,
              padding: '11px 22px',
              borderRadius: 12,
              cursor: uploading ? 'not-allowed' : 'pointer',
              opacity: uploading ? 0.7 : 1,
            }}
          >
            {uploading ? 'Compressing & Uploading...' : '📸 Choose Photo to Upload'}
            <input type="file" accept="image/*" hidden disabled={uploading} onChange={handleUpload} />
          </label>
        </div>

        {/* Uploaded Photos Grid */}
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#111827', marginBottom: 16 }}>
          Celebration Photos ({photos.length})
        </h2>

        {photos.length === 0 ? (
          <div
            style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: '48px 20px',
              textAlign: 'center',
              border: `1px dashed ${cardBorder}`,
              color: '#6b7280',
              fontSize: 14,
            }}
          >
            No photos uploaded yet. Be the first to share a memory!
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 18 }}>
            {photos.map((photo) => (
              <div
                key={photo.id}
                style={{
                  background: '#ffffff',
                  borderRadius: 16,
                  overflow: 'hidden',
                  border: `1px solid ${cardBorder}`,
                  boxShadow: '0 4px 14px rgba(0,0,0,0.04)',
                }}
              >
                <img
                  src={photo.url}
                  alt={photo.caption || 'Celebration photo'}
                  style={{ width: '100%', height: 210, objectFit: 'cover', display: 'block' }}
                />
                {photo.caption && (
                  <div style={{ padding: '10px 14px', fontSize: 13, fontWeight: 600, color: '#374151' }}>
                    {photo.caption}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
