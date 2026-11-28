'use client';

import styles from './Gallery.module.css';

import React, { useState, useEffect } from 'react';
import { Sparkles, Maximize2, X, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { PeekingPanda } from './PandaIllustrations';

interface GalleryItem {
  id: number | string;
  type: 'photo' | 'video';
  title: string;
  caption: string;
  thumbnail: string;
  mediaUrl: string;
  duration?: string;
}

const PREVIEW_DUMMY_PHOTOS: GalleryItem[] = [
  {
    id: 'preview-1',
    type: 'photo',
    title: 'Little Panda Smiles',
    thumbnail: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80',
    caption: 'Little Panda Smiles',
  },
  {
    id: 'preview-2',
    type: 'photo',
    title: 'Playtime in the Garden',
    thumbnail: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=80',
    caption: 'Playtime in the Garden',
  },
  {
    id: 'preview-3',
    type: 'photo',
    title: 'Cake & Celebration',
    thumbnail: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=800&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=800&q=80',
    caption: 'Cake & Celebration',
  },
  {
    id: 'preview-4',
    type: 'photo',
    title: 'Sweetest Milestone',
    thumbnail: 'https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?auto=format&fit=crop&w=800&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?auto=format&fit=crop&w=800&q=80',
    caption: 'Sweetest Milestone',
  },
];

export const Gallery: React.FC<{ websiteId?: string; isPreview?: boolean }> = ({
  websiteId,
  isPreview = false,
}) => {
  const [items, setItems] = useState<GalleryItem[]>(isPreview ? PREVIEW_DUMMY_PHOTOS : []);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [childName, setChildName] = useState<string>('Birthday Star');
  const [galleryBadge, setGalleryBadge] = useState('Memories in the Bamboo Forest');
  const [galleryTitle, setGalleryTitle] = useState('Photo & Video Gallery');
  const [galleryDescription, setGalleryDescription] = useState('');
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const loadGallery = async () => {
      try {
        const eventRes = await fetch('/api/event', { cache: 'no-store' });
        const eventData = await eventRes.json();
        if (eventData?.event?.childName) setChildName(eventData.event.childName);

        if (isPreview || !websiteId) {
          setItems(isPreview ? PREVIEW_DUMMY_PHOTOS : []);
          return;
        }

        const galleryRes = await fetch(`/api/gallery?websiteId=${encodeURIComponent(websiteId)}`, { cache: 'no-store' });
        const galleryData = await galleryRes.json();

        if (Array.isArray(galleryData?.photos)) {
          setItems(galleryData.photos.slice(0, 8).map((photo: any, index: number) => ({
            id: photo.id || `gallery-${index}`,
            type: photo.mediaType === 'VIDEO' ? 'video' : 'photo',
            title: photo.title || `${eventData?.event?.childName || 'Birthday'} Memory ${index + 1}`,
            caption: photo.caption || 'Captured birthday memory',
            thumbnail: photo.imageUrl,
            mediaUrl: photo.imageUrl,
          })));
        }

        if (galleryData?.section) {
          setGalleryBadge(galleryData.section.badge || 'Memories in the Bamboo Forest');
          setGalleryTitle(galleryData.section.title || 'Photo & Video Gallery');
          setGalleryDescription(galleryData.section.description || '');
        }
      } catch (error) {
        console.warn('Could not fetch gallery:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadGallery();
  }, [websiteId]);

  const handleOpenLightbox = (index: number) => {
    setActiveLightboxIndex(index);
  };

  const handleCloseLightbox = () => {
    setActiveLightboxIndex(null);
  };

  const handleNextLightbox = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeLightboxIndex !== null) {
      setActiveLightboxIndex((activeLightboxIndex + 1) % items.length);
    }
  };

  const handlePrevLightbox = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeLightboxIndex !== null) {
      setActiveLightboxIndex((activeLightboxIndex - 1 + items.length) % items.length);
    }
  };

  const currentItem = activeLightboxIndex !== null ? items[activeLightboxIndex] : null;

  return (
    <section id="gallery" className={`section-wrapper ${styles['gallery-section'] || 'gallery-section'}`}>
      <div className="container">
        {/* Header */}
        <div className="section-header">
          <div className="section-panda-peek" aria-hidden="true">
            <PeekingPanda size={88} />
          </div>
          <div className={styles['section-badge']}>
            <Sparkles size={16} />
            <span>{galleryBadge}</span>
          </div>
          <h2 className="section-title">{galleryTitle}</h2>
          {isPreview && (
            <div style={{ marginTop: 12 }}>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 18px',
                  borderRadius: 999,
                  background: '#2e7d32',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                + Add Photo (Preview)
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = URL.createObjectURL(file);
                    setItems((prev) => [
                      {
                        id: `preview-${Date.now()}`,
                        type: 'photo',
                        title: file.name.replace(/\.[^.]+$/, ''),
                        thumbnail: url,
                        mediaUrl: url,
                        caption: file.name.replace(/\.[^.]+$/, ''),
                      },
                      ...prev,
                    ]);
                  }}
                />
              </label>
            </div>
          )}
          <p className="section-subtitle">
            {galleryDescription || `Explore precious snapshots and captured laughter from ${childName}'s first incredible year.`}
          </p>
        </div>

        {/* Gallery Grid or Empty State */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#789b63' }}>
            <Sparkles size={32} className="animate-spin" />
            <p style={{ marginTop: '10px', fontSize: '0.95rem' }}>Loading precious gallery moments...</p>
          </div>
        ) : items.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '50px 20px',
            background: 'rgba(255, 255, 255, 0.7)',
            borderRadius: '24px',
            border: '2px dashed #dce8d2',
            maxWidth: '540px',
            margin: '0 auto'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '8px' }}>🐼📸</div>
            <h3 style={{ fontSize: '1.25rem', color: '#294b35', marginBottom: '8px', fontFamily: 'var(--font-heading)' }}>
              Memories Coming Soon!
            </h3>
            <p style={{ fontSize: '0.92rem', color: '#688265', margin: 0, lineHeight: 1.5 }}>
              The host family will be uploading captured moments and smiles directly to Google Drive. Check back soon or visit the full photos page!
            </p>
          </div>
        ) : (
          <div className={styles['gallery-grid']}>
            {items.map((item, index) => (
              <div
                key={item.id}
                className={styles['gallery-card']}
                onClick={() => handleOpenLightbox(index)}
                role="button"
                tabIndex={0}
                aria-label={`View ${item.title}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleOpenLightbox(index);
                  }
                }}
              >
                <div className={styles['gallery-media-wrapper']}>
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className={styles['gallery-thumbnail']}
                    loading="lazy"
                  />

                  {item.type === 'video' && (
                    <div className={styles['video-play-indicator']}>
                      <Play size={22} fill="#FFFFFF" color="#FFFFFF" />
                      {item.duration && <span className={styles['video-duration']}>{item.duration}</span>}
                    </div>
                  )}

                  <div className={styles['gallery-overlay']}>
                    <div className={styles['overlay-content']}>
                      <span className={styles['overlay-badge']}>
                        {item.type === 'video' ? 'Play Video' : 'View Fullscreen'}
                      </span>
                      <h4 className={styles['overlay-title']}>{item.title}</h4>
                      <p className={styles['overlay-caption']}>{item.caption}</p>
                    </div>
                    <div className={styles['overlay-expand-btn']}>
                      <Maximize2 size={18} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {currentItem && (
        <div className={styles['lightbox-overlay']} onClick={handleCloseLightbox}>
          <div className={styles['lightbox-dialog']} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={styles['lightbox-close-btn']}
              onClick={handleCloseLightbox}
              aria-label="Close Lightbox"
            >
              <X size={26} />
            </button>

            <button
              type="button"
              className={`${styles['lightbox-nav-btn'] || 'lightbox-nav-btn'} ${styles['prev'] || 'prev'}`}
              onClick={handlePrevLightbox}
              aria-label="Previous Media"
            >
              <ChevronLeft size={32} />
            </button>

            <button
              type="button"
              className={`${styles['lightbox-nav-btn'] || 'lightbox-nav-btn'} ${styles['next'] || 'next'}`}
              onClick={handleNextLightbox}
              aria-label="Next Media"
            >
              <ChevronRight size={32} />
            </button>

            <div className={styles['lightbox-media-container']}>
              {currentItem.type === 'video' ? (
                <video
                  src={currentItem.mediaUrl}
                  controls
                  autoPlay
                  className={styles['lightbox-media-element']}
                  poster={currentItem.thumbnail}
                >
                  Your browser does not support HTML5 video.
                </video>
              ) : (
                <img
                  src={currentItem.mediaUrl}
                  alt={currentItem.title}
                  className={styles['lightbox-media-element']}
                />
              )}
            </div>

            <div className={styles['lightbox-info-bar']}>
              <div>
                <h3 className={styles['lightbox-title']}>{currentItem.title}</h3>
                <p className={styles['lightbox-desc']}>{currentItem.caption}</p>
              </div>
              <div className={styles['lightbox-counter']}>
                {(activeLightboxIndex ?? 0) + 1} / {items.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
