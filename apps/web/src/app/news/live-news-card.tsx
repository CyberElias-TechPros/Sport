'use client';

import Link from 'next/link';
import type { LiveNewsItem } from '@/lib/news-live';
import { liveSlug } from '@/lib/news-live';

/** Branded placeholder shown when a story has no image (the source feed sent none). */
export function ImagePlaceholder({ item, compact = false }: { item: LiveNewsItem; compact?: boolean }) {
  const source = item.sourceName || 'Sporteefied';
  const cat = item.category ? ` · ${item.category}` : '';
  const initial = source.slice(0, 1).toUpperCase();
  return (
    <div
      aria-hidden="true"
      style={{
        width: '100%',
        height: compact ? 110 : 160,
        borderRadius: 8,
        marginBottom: 10,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        background: 'linear-gradient(135deg, #0d1b2a 0%, #1b2a44 55%, #2a3f5f 100%)',
        color: '#eaf1fb',
      }}
    >
      <span
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          background: 'rgba(255,255,255,0.12)',
          fontSize: '1.3rem',
          fontWeight: 800,
        }}
      >
        {initial}
      </span>
      <span style={{ fontSize: '0.72rem', letterSpacing: '0.04em', opacity: 0.8, textAlign: 'center', padding: '0 10px' }}>
        {source}{cat}
      </span>
    </div>
  );
}

/** A live-feed card that links to the item's own detail page (/news/live/<readable-slug>). */
export function LiveNewsCard({ item, compact = false }: { item: LiveNewsItem; compact?: boolean }) {
  const displayTitle = item.simpleTitle?.trim() || item.title;
  const displayBody = item.simpleText?.trim() || item.title;
  const href = `/news/live/${encodeURIComponent(liveSlug(item))}`;

  return (
    <Link
      href={href}
      className="grid-card"
      style={{
        border: '1px solid #e5e5e5',
        borderRadius: 10,
        padding: compact ? 12 : 14,
        background: '#fff',
        display: 'block',
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      {item.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          style={{ width: '100%', height: compact ? 110 : 160, objectFit: 'cover', borderRadius: 8, marginBottom: 10 }}
        />
      ) : (
        <ImagePlaceholder item={item} compact={compact} />
      )}

      {item.sourceName ? (
        <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#888', margin: '0 0 6px' }}>
          {item.sourceName}
          {item.category ? ` · ${item.category}` : ''}
        </p>
      ) : null}

      <h3 style={{ fontSize: compact ? '0.92rem' : '1rem', fontWeight: 600, margin: '0 0 8px', lineHeight: 1.35, color: '#111' }}>
        {displayTitle}
      </h3>

      {displayBody !== displayTitle ? (
        <p style={{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, margin: 0 }}>
          {displayBody.length > (compact ? 160 : 220) ? `${displayBody.slice(0, compact ? 160 : 220)}…` : displayBody}
        </p>
      ) : null}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, fontSize: '0.72rem', color: '#888' }}>
        <span>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</span>
      </div>
    </Link>
  );
}
