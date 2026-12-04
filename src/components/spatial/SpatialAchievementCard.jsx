import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, BadgeCheck, Box, Trophy, User } from 'lucide-react';
import { getUploadUrl } from '../../config/api';
import { handleAvatarError } from '../../utils/imageUtils';

export function SpatialSatelliteCard({ card, slot = 'top-left', previewMode = false }) {
  if (!card) return null;

  const rawPhoto = card.photo || card.image || '';
  const imgUrl = rawPhoto
    ? (rawPhoto.startsWith('/images/') ? rawPhoto : getUploadUrl(rawPhoto))
    : '';
  const handleClick = (e) => {
    if (previewMode) e.preventDefault();
  };

  if (slot === 'bottom-left') {
    const dest = card.linkTo || '/achievements';
    const metaLine = [
      card.rankOrAward || card.percentage,
      card.studentClass || 'CBSE Board',
      card.academicSession || card.session || card.rank
    ]
      .filter(Boolean)
      .join(' • ');

    return (
      <Link to={dest} onClick={handleClick} className="spatial-satellite sat-bottom-left" aria-label={card.studentName || card.title}>
        <div className="sat-avatar-ring">
          <div className="sat-avatar-inner">
            {imgUrl && !imgUrl.startsWith('data:image/svg+xml') ? (
              <img src={imgUrl} alt={card.studentName || card.title} onError={handleAvatarError} />
            ) : (
              <User size={24} aria-hidden="true" />
            )}
          </div>
          <span className="sat-avatar-badge" aria-hidden="true">
            <Award size={11} />
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <span className="sat-kicker sat-kicker-gold">
            {card.cardBadge || card.cardTitle || 'SCHOOL TOPPER'}
          </span>
          <span className="sat-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {card.studentName || card.title}
          </span>
          <span className="sat-desc" style={{ fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {metaLine || card.achievementTitle}
          </span>
        </div>
      </Link>
    );
  }

  if (slot === 'right') {
    const dest = card.buttonLink || card.linkTo || '/facilities';
    return (
      <div className="spatial-satellite sat-right">
        <div className="sat-header-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Box size={18} style={{ color: 'var(--stitch-primary)' }} aria-hidden="true" />
            <span className="sat-kicker">{card.cardTitle || card.subtitle || 'CAMPUS TOUR'}</span>
          </div>
          <span className="sat-badge-pill">360° SPATIAL</span>
        </div>

        <div style={{ textAlign: 'left' }}>
          <div className="sat-title" style={{ fontSize: '0.96rem' }}>
            {card.title || 'Explore MPSA Spatial Labs & Observatory'}
          </div>
          <div className="sat-desc" style={{ fontSize: '12px', marginTop: '0.2rem' }}>
            {card.description || 'Immersive scientific exploration'}
          </div>
        </div>

        <Link to={dest} onClick={handleClick} className="sat-launch-btn">
          <span>{card.buttonText || 'Launch View'}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  // Default: top-left student achievement satellite
  const dest = card.buttonLink || card.linkTo || '/achievements';
  const isStudentRecord = Boolean(card.achievementTitle || card.studentName);
  const heading = card.achievementTitle || card.title;
  const subParts = [
    card.academicSession || card.session || card.year
      ? `${card.academicSession || card.session || card.year}`
      : '',
    card.studentName && card.studentClass
      ? `${card.studentName} (${card.studentClass})`
      : card.studentName || card.studentClass || ''
  ].filter(Boolean);
  const detailHighlight =
    card.rankOrAward || card.achievementDescription || card.competitionOrExam || card.description;

  return (
    <Link to={dest} onClick={handleClick} className="spatial-satellite sat-top-left" aria-label={heading}>
      <div className="sat-header-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <span className="sat-status-dot" aria-hidden="true" />
          <span className="sat-kicker">
            {card.cardBadge || card.cardTitle || card.subtitle || 'STUDENT ACHIEVEMENT'}
          </span>
        </div>
        <BadgeCheck size={16} style={{ color: 'var(--stitch-primary)' }} aria-hidden="true" />
      </div>

      <h4 className="sat-title">{heading}</h4>
      <p className="sat-desc">
        {subParts.length > 0 ? `${subParts.join(' • ')}${detailHighlight ? ' • ' : ''}` : ''}
        {detailHighlight && (
          <span style={{ color: 'var(--stitch-primary)', fontWeight: 600 }}>
            {detailHighlight}
          </span>
        )}
      </p>

      <div className="sat-footer-link">
        <span>{card.buttonText || (isStudentRecord ? 'View Student Honors' : 'View Honor Roll')}</span>
        <ArrowRight size={13} aria-hidden="true" />
      </div>
    </Link>
  );
}

export function SpatialMobileSatellite({ card, previewMode = false }) {
  if (!card) return null;
  const dest = card.linkTo || (card.cardType === 'tour' ? '/facilities' : '/achievements');
  const handleClick = (e) => {
    if (previewMode) e.preventDefault();
  };

  const isTour = card.cardType === 'tour';
  const rawPhoto = card.photo || card.image || '';
  const imgUrl = rawPhoto
    ? (rawPhoto.startsWith('/images/') ? rawPhoto : getUploadUrl(rawPhoto))
    : '';
  const hasPhoto = Boolean(imgUrl && !imgUrl.startsWith('data:image/svg+xml') && !isTour);
  const IconComp = isTour ? Box : card.cardBadge?.includes('TOPPER') || card.cardType === 'topper' ? Award : Trophy;
  const accentColor = isTour ? 'var(--stitch-tertiary)' : 'var(--stitch-primary)';

  const primaryTitle = card.studentName
    ? `${card.studentName}${card.rankOrAward ? ` (${card.rankOrAward})` : card.percentage ? ` (${card.percentage})` : ''}`
    : card.achievementTitle || card.title;
  const secondaryMeta = [card.studentClass, card.academicSession, card.achievementTitle]
    .filter(Boolean)
    .join(' • ');

  return (
    <Link to={dest} onClick={handleClick} className="spatial-sat-mobile-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
        {hasPhoto && (
          <div className="sat-avatar-ring" style={{ width: '40px', height: '40px' }}>
            <div className="sat-avatar-inner">
              <img src={imgUrl} alt={card.studentName || primaryTitle} onError={handleAvatarError} />
            </div>
          </div>
        )}
        <div style={{ minWidth: 0 }}>
          <span className="sat-kicker" style={{ color: accentColor }}>
            {card.cardBadge || card.cardTitle || (isTour ? 'Campus Tour' : 'Student Achievement')}
          </span>
          <div className="sat-title" style={{ fontSize: '0.95rem', marginTop: '0.15rem' }}>
            {primaryTitle}
          </div>
          {!isTour && secondaryMeta && (
            <div className="sat-desc" style={{ fontSize: '0.75rem', marginTop: '0.15rem' }}>
              {secondaryMeta}
            </div>
          )}
        </div>
      </div>
      <IconComp size={22} style={{ color: accentColor, flexShrink: 0 }} aria-hidden="true" />
    </Link>
  );
}

export default memo(SpatialSatelliteCard);
