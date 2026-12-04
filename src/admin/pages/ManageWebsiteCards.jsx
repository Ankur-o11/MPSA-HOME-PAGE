import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  ExternalLink,
  Layers,
  LayoutGrid,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, getUploadUrl } from '../../config/api';
import ImageInputSelector from '../components/ImageInputSelector';
import { isValidUrlOrEmpty, saveCmsJson } from '../utils/cmsHelpers';
import { WEBSITE_CARD_PAGES } from '../../data/defaultWebsiteCards';
import { CARD_ICON_OPTIONS, resolveCardIcon } from '../../utils/cardIcons';

const SECTION_OPTIONS_BY_PAGE = {
  home: [
    { key: 'telemetry', label: 'Hero Telemetry Dock' },
    { key: 'collection:advantage', label: 'Home Highlights (Advantages)' },
    { key: 'collection:achievement', label: 'Home Achievements & Satellites' }
  ],
  about: [
    { key: 'stats', label: 'Hero Stats Grid' },
    { key: 'mosaic', label: 'Campus Mosaic Photo Cards' },
    { key: 'values', label: 'Core Moral Values' },
    { key: 'infrastructure', label: 'Infrastructure Pillars' }
  ],
  academics: [
    { key: 'telemetry', label: 'Hero Telemetry Docks' },
    { key: 'levels', label: 'Academic Wing Cards' },
    { key: 'streams', label: 'Senior Secondary Streams' },
    { key: 'pedagogy', label: 'Teaching Methodology Cards' },
    { key: 'exams', label: 'Examination Milestones' }
  ],
  admissions: [
    { key: 'steps', label: 'Admission Process Steps' },
    { key: 'documents', label: 'Required Document Cards' },
    { key: 'faqs', label: 'Admission FAQs' }
  ],
  facilities: [
    { key: 'quarters', label: 'Interactive Campus Quarters' },
    { key: 'telemetry', label: 'Facility Telemetry Bar' },
    { key: 'bento', label: 'Architectural Deep-Dive Cards' },
    { key: 'collection:facility', label: '8 Pillars Facilities Cards' }
  ],
  achievements: [
    { key: 'metrics', label: 'Hero Metric Cards' },
    { key: 'collection:achievement', label: 'Achievements Wall Cards' }
  ],
  gallery: [
    { key: 'collage', label: 'Campus Experience Collage' },
    { key: 'stats', label: 'Experience Stats Strip' }
  ],
  notices: [{ key: 'collection:notice', label: 'Notice Board Cards' }],
  events: [{ key: 'collection:event', label: 'Campus Events Cards' }],
  founder: [
    { key: 'focus', label: 'Contribution Focus Cards' },
    { key: 'monuments', label: 'Educational Vision Pillars' }
  ],
  director: [
    { key: 'metrics', label: 'Hero Metric Counters' },
    { key: 'pillars', label: 'Strategic Vision Pillars' }
  ],
  principal: [
    { key: 'pillars', label: 'Educational Philosophy Pillars' },
    { key: 'facets', label: 'Leadership Facet Cards' }
  ],
  faculty: [
    { key: 'credo', label: 'Teaching Community Credo' },
    { key: 'philosophy', label: 'Teaching Philosophy Pillars' },
    { key: 'departments', label: 'Academic Department Wings' },
    { key: 'gallery', label: 'Mentorship Gallery Cards' }
  ],
  contact: [{ key: 'info', label: 'Contact Channel Bento Cards' }]
};

const ALL_FILTER_TABS = [
  { key: 'all', label: 'All Pages' },
  ...WEBSITE_CARD_PAGES,
  { key: 'notices', label: 'Notices' },
  { key: 'events', label: 'Events' }
];

const EMPTY_FORM = {
  _kind: 'websiteCard',
  _id: null,
  cardKey: '',
  page: 'about',
  section: 'values',
  title: '',
  subtitle: '',
  description: '',
  image: '',
  badge: '',
  icon: 'Sparkles',
  buttonText: '',
  buttonLink: '',
  displayOrder: 1,
  isActive: true,
  specLeft: '',
  specRight: '',
  hasDraft: false
};

function isCardLinkValid(url) {
  const val = String(url || '').trim();
  if (!val) return true;
  if (val.startsWith('#') && val.length > 1) return true;
  return isValidUrlOrEmpty(val, true);
}

function getEffectiveCardValues(card) {
  if (card._kind === 'websiteCard' && card.hasDraft && card.draft) {
    return { ...card, ...card.draft, _showingDraft: true };
  }
  return { ...card, _showingDraft: false };
}

function normalizeCollectionCard(kind, doc, idx) {
  if (kind === 'advantage') {
    return {
      _kind: 'advantage',
      _id: doc._id,
      cardKey: `advantage-${doc._id}`,
      page: 'home',
      section: 'Home Highlights (Advantages)',
      title: doc.title || '',
      subtitle: doc.subtitle || '',
      description: doc.description || '',
      image: doc.image || '',
      badge: 'Home Pillar',
      icon: doc.icon || 'Award',
      buttonText: doc.buttonText || '',
      buttonLink: doc.buttonLink || '/academics',
      displayOrder: doc.displayOrder ?? idx + 1,
      isActive: doc.isActive !== false,
      raw: doc
    };
  }
  if (kind === 'facility') {
    return {
      _kind: 'facility',
      _id: doc._id,
      cardKey: `facility-${doc._id}`,
      page: 'facilities',
      section: '8 Pillars Facilities Cards',
      title: doc.name || '',
      subtitle: doc.subtitle || doc.category || '',
      description: doc.description || '',
      image: doc.image || '',
      badge: doc.category || 'Academic',
      icon: doc.icon || 'Building2',
      buttonText: doc.buttonText || '',
      buttonLink: doc.buttonLink || '',
      specLeft: doc.specLeft || '',
      specRight: doc.specRight || '',
      displayOrder: doc.displayOrder ?? idx + 1,
      isActive: doc.isPublished !== false,
      raw: doc
    };
  }
  if (kind === 'achievement') {
    return {
      _kind: 'achievement',
      _id: doc._id,
      cardKey: `achievement-${doc._id}`,
      page: doc.showOnHome ? 'home' : 'achievements',
      section: 'Achievements Showcase',
      title: doc.title || '',
      subtitle: doc.subtitle || doc.competitionOrExam || doc.year || '',
      description: doc.description || '',
      image: doc.image || '',
      badge: doc.category || 'Academic',
      icon: 'Trophy',
      buttonText: doc.buttonText || '',
      buttonLink: doc.buttonLink || '/achievements',
      displayOrder: doc.displayOrder ?? idx + 1,
      isActive: doc.isPublished !== false,
      raw: doc
    };
  }
  if (kind === 'event') {
    return {
      _kind: 'event',
      _id: doc._id,
      cardKey: `event-${doc._id}`,
      page: 'events',
      section: doc.isUpcoming ? 'Upcoming Events' : 'Past Events',
      title: doc.title || '',
      subtitle: doc.subtitle || doc.location || doc.dateText || '',
      description: doc.description || '',
      image: doc.image || '',
      badge: doc.category || 'Event',
      icon: 'Calendar',
      buttonText: doc.buttonText || 'View Event Details',
      buttonLink: doc.buttonLink || '',
      displayOrder: idx + 1,
      isActive: doc.isPublished !== false,
      raw: doc
    };
  }
  return {
    _kind: 'notice',
    _id: doc._id,
    cardKey: `notice-${doc._id}`,
    page: 'notices',
    section: 'Notice Board Cards',
    title: doc.title || '',
    subtitle: doc.subtitle || doc.dateText || '',
    description: doc.description || '',
    image: doc.image || '',
    badge: doc.category || 'General',
    icon: 'FileCheck2',
    buttonText: doc.buttonText || 'Download Circular',
    buttonLink: doc.fileUrl || '',
    displayOrder: doc.displayOrder ?? idx + 1,
    isActive: doc.isPublished !== false,
    raw: doc
  };
}

function CardLivePreview({ card }) {
  const IconComp = resolveCardIcon(card.icon, Sparkles);
  const imgSrc = card.image ? getUploadUrl(card.image) : '';

  return (
    <div
      style={{
        background: 'linear-gradient(145deg, #111824 0%, #1b2230 100%)',
        border: '1px solid rgba(242, 202, 80, 0.28)',
        borderRadius: '18px',
        overflow: 'hidden',
        color: '#dfe2eb',
        boxShadow: '0 20px 44px rgba(0, 0, 0, 0.35)',
        maxWidth: '420px',
        width: '100%',
        margin: '0 auto'
      }}
    >
      {imgSrc && (
        <div style={{ position: 'relative', height: '180px', overflow: 'hidden', background: '#0c1118' }}>
          <img
            src={imgSrc}
            alt={card.title || 'Card preview'}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(17,24,36,0.9) 0%, transparent 55%)'
            }}
          />
          {card.badge && (
            <span
              style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                padding: '0.25rem 0.65rem',
                borderRadius: '9999px',
                background: 'rgba(17, 24, 36, 0.85)',
                color: '#f2ca50',
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em'
              }}
            >
              {card.badge}
            </span>
          )}
        </div>
      )}

      <div style={{ padding: '1.35rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'rgba(242, 202, 80, 0.14)',
              color: '#f2ca50',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <IconComp size={22} />
          </div>
          {!imgSrc && card.badge && (
            <span
              style={{
                padding: '0.22rem 0.65rem',
                borderRadius: '9999px',
                background: 'rgba(242, 202, 80, 0.12)',
                color: '#f2ca50',
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em'
              }}
            >
              {card.badge}
            </span>
          )}
        </div>

        {card.subtitle && (
          <div
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: '#ecca89',
              marginBottom: '0.25rem'
            }}
          >
            {card.subtitle}
          </div>
        )}

        <h4 style={{ margin: '0 0 0.5rem', fontSize: '1.2rem', fontWeight: 700, color: '#ffffff' }}>
          {card.title || 'Untitled Card'}
        </h4>

        {card.description && (
          <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.6, color: '#cbd5e1' }}>
            {card.description}
          </p>
        )}

        {card.buttonText && (
          <div
            style={{
              marginTop: '1.1rem',
              paddingTop: '0.85rem',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: '#f2ca50',
              fontSize: '0.84rem',
              fontWeight: 700
            }}
          >
            <span>{card.buttonText}</span>
            <ArrowRight size={15} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function ManageWebsiteCards() {
  const { authFetch } = useAuth();
  const [websiteCards, setWebsiteCards] = useState([]);
  const [collectionCards, setCollectionCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [selectedPage, setSelectedPage] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [showEditorModal, setShowEditorModal] = useState(false);
  const [previewCard, setPreviewCard] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const loadAllCards = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [wcRes, advRes, facRes, achRes, evtRes, notRes] = await Promise.all([
        authFetch(`${API_BASE_URL}/admin/website-cards`),
        authFetch(`${API_BASE_URL}/admin/advantages`),
        authFetch(`${API_BASE_URL}/admin/facilities`),
        authFetch(`${API_BASE_URL}/admin/achievements`),
        authFetch(`${API_BASE_URL}/admin/events`),
        authFetch(`${API_BASE_URL}/admin/notices`)
      ]);

      if (!wcRes.ok) {
        const err = await wcRes.json().catch(() => ({}));
        throw new Error(err.message || 'Unable to load website cards.');
      }

      const [wcData, advData, facData, achData, evtData, notData] = await Promise.all([
        wcRes.json(),
        advRes.ok ? advRes.json() : [],
        facRes.ok ? facRes.json() : [],
        achRes.ok ? achRes.json() : [],
        evtRes.ok ? evtRes.json() : [],
        notRes.ok ? notRes.json() : []
      ]);

      setWebsiteCards(
        (Array.isArray(wcData) ? wcData : []).map((c) => ({ ...c, _kind: 'websiteCard' }))
      );

      const combinedCollections = [
        ...(Array.isArray(advData) ? advData : []).map((d, i) =>
          normalizeCollectionCard('advantage', d, i)
        ),
        ...(Array.isArray(facData) ? facData : []).map((d, i) =>
          normalizeCollectionCard('facility', d, i)
        ),
        ...(Array.isArray(achData) ? achData : []).map((d, i) =>
          normalizeCollectionCard('achievement', d, i)
        ),
        ...(Array.isArray(evtData) ? evtData : []).map((d, i) =>
          normalizeCollectionCard('event', d, i)
        ),
        ...(Array.isArray(notData) ? notData : []).map((d, i) =>
          normalizeCollectionCard('notice', d, i)
        )
      ];
      setCollectionCards(combinedCollections);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load website cards from server.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadAllCards();
  }, [loadAllCards]);

  const allCards = useMemo(() => {
    return [...websiteCards, ...collectionCards];
  }, [websiteCards, collectionCards]);

  const pendingDraftCount = useMemo(
    () => websiteCards.filter((c) => c.hasDraft).length,
    [websiteCards]
  );

  const filteredCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCards.filter((card) => {
      const effective = getEffectiveCardValues(card);
      if (selectedPage !== 'all' && card.page !== selectedPage) return false;
      if (sourceFilter === 'sections' && card._kind !== 'websiteCard') return false;
      if (sourceFilter === 'collections' && card._kind === 'websiteCard') return false;
      if (statusFilter === 'active' && effective.isActive === false) return false;
      if (statusFilter === 'inactive' && effective.isActive !== false) return false;
      if (statusFilter === 'drafts' && !card.hasDraft) return false;

      if (!q) return true;
      return [
        effective.title,
        effective.subtitle,
        effective.description,
        card.page,
        card.section,
        card.cardKey,
        effective.badge
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q));
    });
  }, [allCards, selectedPage, sourceFilter, statusFilter, searchQuery]);

  const showToast = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => {
      setStatusMsg((cur) => (cur === msg ? '' : cur));
    }, 4500);
  };

  const openCreateModal = () => {
    const defaultPage = selectedPage !== 'all' && selectedPage !== 'notices' && selectedPage !== 'events'
      ? selectedPage
      : 'about';
    const pageSections = SECTION_OPTIONS_BY_PAGE[defaultPage] || [];
    const firstSection = pageSections.find((s) => !s.key.startsWith('collection:'))?.key || 'values';
    setFormData({
      ...EMPTY_FORM,
      page: defaultPage,
      section: firstSection,
      displayOrder:
        websiteCards.filter((c) => c.page === defaultPage && c.section === firstSection).length + 1
    });
    setShowEditorModal(true);
  };

  const openEditModal = (card) => {
    const src = getEffectiveCardValues(card);
    setFormData({
      _kind: card._kind,
      _id: card._id,
      cardKey: card.cardKey || '',
      page: src.page || 'about',
      section: src.section || 'values',
      title: src.title || '',
      subtitle: src.subtitle || '',
      description: src.description || '',
      image: src.image || '',
      badge: src.badge || '',
      icon: src.icon || 'Sparkles',
      buttonText: src.buttonText || '',
      buttonLink: src.buttonLink || '',
      displayOrder: src.displayOrder ?? 1,
      isActive: src.isActive !== false,
      specLeft: card.specLeft || '',
      specRight: card.specRight || '',
      hasDraft: Boolean(card.hasDraft)
    });
    setShowEditorModal(true);
  };

  const handleSaveCard = async (saveMode = 'publish') => {
    setErrorMsg('');
    if (!formData.title.trim()) {
      setErrorMsg('Card Title is required.');
      return;
    }
    if (!isCardLinkValid(formData.buttonLink)) {
      setErrorMsg('Button Link must start with /, #, https://, http://, mailto:, or tel:.');
      return;
    }

    setSaving(true);
    try {
      if (formData._kind === 'websiteCard') {
        const payload = {
          page: formData.page,
          section: formData.section,
          title: formData.title.trim(),
          subtitle: formData.subtitle.trim(),
          description: formData.description.trim(),
          image: formData.image.trim(),
          badge: formData.badge.trim(),
          icon: formData.icon.trim() || 'Sparkles',
          buttonText: formData.buttonText.trim(),
          buttonLink: formData.buttonLink.trim(),
          displayOrder: Number(formData.displayOrder) || 0,
          isActive: Boolean(formData.isActive),
          saveMode
        };

        if (formData._id) {
          await saveCmsJson(
            authFetch,
            `${API_BASE_URL}/admin/website-cards/${formData._id}`,
            'PUT',
            payload
          );
          showToast(
            saveMode === 'draft'
              ? 'Draft saved! Click "Preview" to inspect before publishing.'
              : 'Website card published live!'
          );
        } else {
          await saveCmsJson(authFetch, `${API_BASE_URL}/admin/website-cards`, 'POST', payload);
          showToast(
            saveMode === 'draft'
              ? 'New card saved as draft!'
              : 'New website card created & published live!'
          );
        }
      } else {
        // Collection-backed card update on its existing native collection
        const orderVal = Number(formData.displayOrder) || 0;
        let endpoint = '';
        let payload = {};
        if (formData._kind === 'advantage') {
          endpoint = `${API_BASE_URL}/admin/advantages/${formData._id}`;
          payload = {
            title: formData.title.trim(),
            subtitle: formData.subtitle.trim(),
            description: formData.description.trim(),
            image: formData.image.trim(),
            icon: formData.icon.trim() || 'Award',
            buttonText: formData.buttonText.trim(),
            buttonLink: formData.buttonLink.trim(),
            displayOrder: orderVal,
            isActive: Boolean(formData.isActive)
          };
        } else if (formData._kind === 'facility') {
          endpoint = `${API_BASE_URL}/admin/facilities/${formData._id}`;
          payload = {
            name: formData.title.trim(),
            subtitle: formData.subtitle.trim(),
            description: formData.description.trim(),
            image: formData.image.trim(),
            category: formData.badge.trim() || 'Academic',
            icon: formData.icon.trim() || 'Building2',
            buttonText: formData.buttonText.trim(),
            buttonLink: formData.buttonLink.trim(),
            specLeft: formData.specLeft.trim(),
            specRight: formData.specRight.trim(),
            displayOrder: orderVal,
            isPublished: Boolean(formData.isActive)
          };
        } else if (formData._kind === 'achievement') {
          endpoint = `${API_BASE_URL}/admin/achievements/${formData._id}`;
          payload = {
            title: formData.title.trim(),
            subtitle: formData.subtitle.trim(),
            description: formData.description.trim(),
            image: formData.image.trim(),
            category: formData.badge.trim() || 'Academic',
            buttonText: formData.buttonText.trim(),
            buttonLink: formData.buttonLink.trim(),
            displayOrder: orderVal,
            isPublished: Boolean(formData.isActive)
          };
        } else if (formData._kind === 'event') {
          endpoint = `${API_BASE_URL}/admin/events/${formData._id}`;
          payload = {
            title: formData.title.trim(),
            subtitle: formData.subtitle.trim(),
            description: formData.description.trim(),
            image: formData.image.trim(),
            category: formData.badge.trim() || 'Event',
            buttonText: formData.buttonText.trim(),
            buttonLink: formData.buttonLink.trim(),
            isPublished: Boolean(formData.isActive)
          };
        } else if (formData._kind === 'notice') {
          endpoint = `${API_BASE_URL}/admin/notices/${formData._id}`;
          payload = {
            title: formData.title.trim(),
            subtitle: formData.subtitle.trim(),
            description: formData.description.trim(),
            image: formData.image.trim(),
            category: formData.badge.trim() || 'General',
            buttonText: formData.buttonText.trim(),
            fileUrl: formData.buttonLink.trim(),
            displayOrder: orderVal,
            isPublished: Boolean(formData.isActive)
          };
        }
        await saveCmsJson(authFetch, endpoint, 'PUT', payload);
        showToast('Collection card updated live!');
      }

      setShowEditorModal(false);
      await loadAllCards();
    } catch (err) {
      setErrorMsg(err.message || 'Unable to save card changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (card) => {
    setErrorMsg('');
    const effective = getEffectiveCardValues(card);
    const nextActive = !effective.isActive;
    try {
      if (card._kind === 'websiteCard') {
        await saveCmsJson(
          authFetch,
          `${API_BASE_URL}/admin/website-cards/${card._id}`,
          'PUT',
          { isActive: nextActive, saveMode: 'publish' }
        );
      } else {
        const endpointMap = {
          advantage: `${API_BASE_URL}/admin/advantages/${card._id}`,
          facility: `${API_BASE_URL}/admin/facilities/${card._id}`,
          achievement: `${API_BASE_URL}/admin/achievements/${card._id}`,
          event: `${API_BASE_URL}/admin/events/${card._id}`,
          notice: `${API_BASE_URL}/admin/notices/${card._id}`
        };
        const field = card._kind === 'advantage' ? 'isActive' : 'isPublished';
        await saveCmsJson(authFetch, endpointMap[card._kind], 'PUT', { [field]: nextActive });
      }
      showToast(`Card ${nextActive ? 'activated' : 'deactivated'} live!`);
      await loadAllCards();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update active status.');
    }
  };

  const handlePublishSingleDraft = async (card) => {
    try {
      await saveCmsJson(
        authFetch,
        `${API_BASE_URL}/admin/website-cards/${card._id}/publish`,
        'POST',
        {}
      );
      showToast(`"${card.draft?.title || card.title}" published live!`);
      await loadAllCards();
    } catch (err) {
      setErrorMsg(err.message || 'Error publishing draft.');
    }
  };

  const handleDiscardDraft = async (card) => {
    try {
      await saveCmsJson(
        authFetch,
        `${API_BASE_URL}/admin/website-cards/${card._id}/discard-draft`,
        'POST',
        {}
      );
      showToast('Draft changes discarded.');
      await loadAllCards();
    } catch (err) {
      setErrorMsg(err.message || 'Error discarding draft.');
    }
  };

  const handlePublishAllDrafts = async () => {
    setSaving(true);
    try {
      const result = await saveCmsJson(
        authFetch,
        `${API_BASE_URL}/admin/website-cards/publish-all`,
        'POST',
        {}
      );
      showToast(`Published ${result.publishedCount || 0} draft card(s) to live website!`);
      await loadAllCards();
    } catch (err) {
      setErrorMsg(err.message || 'Error publishing drafts.');
    } finally {
      setSaving(false);
    }
  };

  const handleMoveOrder = async (card, direction) => {
    if (card._kind !== 'websiteCard') {
      const nextOrder = Math.max(0, (card.displayOrder ?? 0) + direction);
      const endpointMap = {
        advantage: `${API_BASE_URL}/admin/advantages/${card._id}`,
        facility: `${API_BASE_URL}/admin/facilities/${card._id}`,
        achievement: `${API_BASE_URL}/admin/achievements/${card._id}`,
        notice: `${API_BASE_URL}/admin/notices/${card._id}`
      };
      if (!endpointMap[card._kind]) return;
      try {
        await saveCmsJson(authFetch, endpointMap[card._kind], 'PUT', { displayOrder: nextOrder });
        await loadAllCards();
      } catch (err) {
        setErrorMsg(err.message || 'Failed to reorder card.');
      }
      return;
    }

    const siblings = websiteCards
      .filter((c) => c.page === card.page && c.section === card.section)
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    const idx = siblings.findIndex((c) => c._id === card._id);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= siblings.length) return;

    const current = siblings[idx];
    const target = siblings[swapIdx];
    const items = siblings.map((c, i) => {
      if (c._id === current._id) return { id: c._id, displayOrder: swapIdx + 1 };
      if (c._id === target._id) return { id: c._id, displayOrder: idx + 1 };
      return { id: c._id, displayOrder: i + 1 };
    });

    try {
      await saveCmsJson(authFetch, `${API_BASE_URL}/admin/website-cards/reorder`, 'PUT', {
        items
      });
      showToast('Card display order updated.');
      await loadAllCards();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to reorder cards.');
    }
  };

  const handleDeleteCard = async (card) => {
    if (
      !window.confirm(
        `Delete card "${card.title}" permanently? Consider toggling Active to "Hidden" instead if you want to keep it.`
      )
    ) {
      return;
    }
    try {
      const endpointMap = {
        websiteCard: `${API_BASE_URL}/admin/website-cards/${card._id}`,
        advantage: `${API_BASE_URL}/admin/advantages/${card._id}`,
        facility: `${API_BASE_URL}/admin/facilities/${card._id}`,
        achievement: `${API_BASE_URL}/admin/achievements/${card._id}`,
        event: `${API_BASE_URL}/admin/events/${card._id}`,
        notice: `${API_BASE_URL}/admin/notices/${card._id}`
      };
      await saveCmsJson(authFetch, endpointMap[card._kind], 'DELETE');
      showToast(`Card "${card.title}" deleted.`);
      await loadAllCards();
    } catch (err) {
      setErrorMsg(err.message || 'Error deleting card.');
    }
  };

  const handleSeedMissing = async () => {
    setSaving(true);
    try {
      const res = await saveCmsJson(
        authFetch,
        `${API_BASE_URL}/admin/website-cards/seed`,
        'POST',
        {}
      );
      showToast(
        res.inserted > 0
          ? `Restored ${res.inserted} missing default card(s).`
          : 'All default website section cards are already present.'
      );
      await loadAllCards();
    } catch (err) {
      setErrorMsg(err.message || 'Error syncing default cards.');
    } finally {
      setSaving(false);
    }
  };

  const availableSectionsForForm = useMemo(() => {
    const opts = SECTION_OPTIONS_BY_PAGE[formData.page] || [];
    return opts.filter((o) => !o.key.startsWith('collection:'));
  }, [formData.page]);

  return (
    <div>
      {/* Header Banner */}
      <div
        className="admin-card-box"
        style={{
          background: 'linear-gradient(135deg, #0D2E4E 0%, #164470 100%)',
          color: '#FFFFFF',
          border: 'none',
          marginBottom: '1.5rem'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap'
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.78rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#F2CA50',
                marginBottom: '0.35rem'
              }}
            >
              <LayoutGrid size={15} />
              <span>Website Cards Management</span>
            </div>
            <h2 style={{ color: '#FFFFFF', fontSize: '1.65rem', margin: '0 0 0.35rem' }}>
              All Website Cards ({allCards.length})
            </h2>
            <p style={{ color: '#CBD5E1', margin: 0, maxWidth: '680px', fontSize: '0.92rem' }}>
              Edit titles, subtitles, descriptions, images, button labels, destination links, order, and visibility across every page—with live card preview before publishing.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            {pendingDraftCount > 0 && (
              <button
                type="button"
                onClick={handlePublishAllDrafts}
                disabled={saving}
                className="btn btn-primary"
                style={{ backgroundColor: '#16A34A', color: '#fff', border: 'none' }}
              >
                <Send size={16} /> Publish All Drafts ({pendingDraftCount})
              </button>
            )}
            <button
              type="button"
              onClick={handleSeedMissing}
              disabled={saving}
              className="btn"
              style={{ backgroundColor: 'rgba(255,255,255,0.14)', color: '#fff' }}
              title="Ensure all built-in page section cards exist in MongoDB"
            >
              <RefreshCw size={16} /> Sync Default Cards
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="btn"
              style={{ backgroundColor: '#F2CA50', color: '#1E293B', fontWeight: 700 }}
            >
              <Plus size={18} /> Add New Card
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Banners */}
      {statusMsg && (
        <div
          style={{
            padding: '0.85rem 1.25rem',
            borderRadius: '8px',
            backgroundColor: '#ECFDF5',
            border: '1px solid #A7F3D0',
            color: '#065F46',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 600
          }}
        >
          <CheckCircle2 size={18} />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div
          style={{
            padding: '0.85rem 1.25rem',
            borderRadius: '8px',
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#991B1B',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontWeight: 600
          }}
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            style={{ background: 'none', border: 'none', color: '#991B1B', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="admin-card-box" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          {ALL_FILTER_TABS.map((tab) => {
            const count =
              tab.key === 'all'
                ? allCards.length
                : allCards.filter((c) => c.page === tab.key).length;
            const active = selectedPage === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedPage(tab.key)}
                style={{
                  padding: '0.42rem 0.85rem',
                  borderRadius: '9999px',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  border: active ? '1px solid var(--primary-navy)' : '1px solid var(--border-color)',
                  backgroundColor: active ? 'var(--primary-navy)' : '#F8FAFC',
                  color: active ? '#FFFFFF' : 'var(--text-main)',
                  cursor: 'pointer'
                }}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '0.85rem',
            alignItems: 'center'
          }}
        >
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#64748B'
              }}
            />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '2.25rem' }}
              placeholder="Search title, subtitle, section, description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="form-control"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
          >
            <option value="all">All Card Sources</option>
            <option value="sections">Page Section Cards (WebsiteCard)</option>
            <option value="collections">Collection Cards (Advantages, Facilities, etc.)</option>
          </select>

          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Hidden / Inactive Only</option>
            <option value="drafts">Unpublished Drafts ({pendingDraftCount})</option>
          </select>
        </div>
      </div>

      {/* Cards Table */}
      <div className="admin-card-box">
        <div className="admin-card-header">
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers size={20} color="#C49A21" />
            <span>Showing {filteredCards.length} Card(s)</span>
          </h3>
          <a
            href={selectedPage === 'all' || selectedPage === 'home' ? '/' : `/${selectedPage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
            style={{ backgroundColor: '#F1F5F9', color: '#0D2E4E', fontSize: '0.85rem' }}
          >
            <ExternalLink size={15} /> Open Live Page
          </a>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748B' }}>
            Loading website cards...
          </div>
        ) : filteredCards.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748B' }}>
            <p style={{ marginBottom: '1rem' }}>No cards match the current filter.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedPage('all');
                setSourceFilter('all');
                setStatusFilter('all');
                setSearchQuery('');
              }}
              className="btn btn-primary"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '72px' }}>Order</th>
                  <th>Card</th>
                  <th>Page / Section</th>
                  <th>Button &amp; Link</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCards.map((card) => {
                  const effective = getEffectiveCardValues(card);
                  const IconComp = resolveCardIcon(effective.icon, Sparkles);
                  const thumb = effective.image ? getUploadUrl(effective.image) : '';

                  return (
                    <tr key={`${card._kind}-${card._id}`}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <span style={{ fontWeight: 700, minWidth: '20px' }}>
                            {effective.displayOrder ?? '-'}
                          </span>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <button
                              type="button"
                              className="btn-icon"
                              style={{ padding: '2px 4px' }}
                              title="Move up"
                              onClick={() => handleMoveOrder(card, -1)}
                            >
                              <ArrowUp size={12} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon"
                              style={{ padding: '2px 4px' }}
                              title="Move down"
                              onClick={() => handleMoveOrder(card, 1)}
                            >
                              <ArrowDown size={12} />
                            </button>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={effective.title}
                              style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '8px',
                                objectFit: 'cover',
                                flexShrink: 0,
                                border: '1px solid var(--border-color)'
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '8px',
                                backgroundColor: '#F1F5F9',
                                color: '#0D2E4E',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}
                            >
                              <IconComp size={18} />
                            </div>
                          )}

                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, color: '#0F172A' }}>
                              {effective.title}
                            </div>
                            {effective.subtitle && (
                              <div style={{ fontSize: '0.78rem', color: '#8C6A12', fontWeight: 600 }}>
                                {effective.subtitle}
                              </div>
                            )}
                            {effective.description && (
                              <div
                                style={{
                                  fontSize: '0.8rem',
                                  color: '#64748B',
                                  maxWidth: '320px',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap'
                                }}
                              >
                                {effective.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>
                        <div style={{ textTransform: 'capitalize', fontWeight: 700, fontSize: '0.84rem' }}>
                          {card.page}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#64748B' }}>{card.section}</div>
                        {card._kind !== 'websiteCard' && (
                          <span
                            style={{
                              display: 'inline-block',
                              marginTop: '3px',
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              padding: '1px 6px',
                              borderRadius: '4px',
                              backgroundColor: '#EFF6FF',
                              color: '#1D4ED8',
                              textTransform: 'uppercase'
                            }}
                          >
                            {card._kind} collection
                          </span>
                        )}
                      </td>

                      <td>
                        {effective.buttonText || effective.buttonLink ? (
                          <div style={{ fontSize: '0.8rem' }}>
                            {effective.buttonText && (
                              <div style={{ fontWeight: 600, color: '#0D2E4E' }}>
                                {effective.buttonText}
                              </div>
                            )}
                            {effective.buttonLink && (
                              <div style={{ color: '#64748B', fontFamily: 'monospace' }}>
                                {effective.buttonLink}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: '#94A3B8' }}>—</span>
                        )}
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                          <span
                            className={`status-badge ${effective.isActive ? 'active' : 'inactive'}`}
                          >
                            {effective.isActive ? 'Active' : 'Hidden'}
                          </span>
                          {card.hasDraft && (
                            <span
                              className="status-badge"
                              style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}
                            >
                              Unpublished Draft
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <div className="action-btn-group" style={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn-icon"
                            title="Preview Card"
                            onClick={() => setPreviewCard(effective)}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon"
                            title="Edit Card"
                            onClick={() => openEditModal(card)}
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon"
                            title={effective.isActive ? 'Deactivate (Hide)' : 'Activate (Show)'}
                            onClick={() => handleToggleActive(card)}
                          >
                            {effective.isActive ? <EyeOff size={15} /> : <CheckCircle2 size={15} />}
                          </button>
                          {card.hasDraft && (
                            <>
                              <button
                                type="button"
                                className="btn-icon"
                                style={{ borderColor: '#16A34A', color: '#16A34A' }}
                                title="Publish Draft Live"
                                onClick={() => handlePublishSingleDraft(card)}
                              >
                                <Send size={15} />
                              </button>
                              <button
                                type="button"
                                className="btn-icon"
                                title="Discard Draft"
                                onClick={() => handleDiscardDraft(card)}
                              >
                                <RotateCcw size={15} />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            className="btn-icon danger"
                            title="Delete Card"
                            onClick={() => handleDeleteCard(card)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showEditorModal && (
        <div className="admin-modal-backdrop" onClick={() => setShowEditorModal(false)}>
          <div
            className="admin-modal-content"
            style={{ maxWidth: '860px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.25rem',
                paddingBottom: '0.85rem',
                borderBottom: '1px solid var(--border-color)'
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: 'var(--primary-navy)' }}>
                  {formData._id ? 'Edit Website Card' : 'Add New Website Card'}
                </h3>
                <span style={{ fontSize: '0.82rem', color: '#64748B' }}>
                  {formData._kind === 'websiteCard'
                    ? 'Save Draft to preview before publishing, or Publish Live immediately.'
                    : `Editing ${formData._kind} collection record directly (preserves existing database ID).`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowEditorModal(false)}
                className="btn-icon"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
              {formData._kind === 'websiteCard' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Page *</label>
                    <select
                      className="form-control"
                      value={formData.page}
                      disabled={Boolean(formData._id)}
                      onChange={(e) => {
                        const nextPage = e.target.value;
                        const secs = (SECTION_OPTIONS_BY_PAGE[nextPage] || []).filter(
                          (o) => !o.key.startsWith('collection:')
                        );
                        setFormData((prev) => ({
                          ...prev,
                          page: nextPage,
                          section: secs[0]?.key || 'highlights'
                        }));
                      }}
                    >
                      {WEBSITE_CARD_PAGES.map((p) => (
                        <option key={p.key} value={p.key}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Section *</label>
                    {availableSectionsForForm.length > 0 ? (
                      <select
                        className="form-control"
                        value={formData.section}
                        disabled={Boolean(formData._id)}
                        onChange={(e) => setFormData((prev) => ({ ...prev, section: e.target.value }))}
                      >
                        {availableSectionsForForm.map((s) => (
                          <option key={s.key} value={s.key}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        className="form-control"
                        value={formData.section}
                        onChange={(e) => setFormData((prev) => ({ ...prev, section: e.target.value }))}
                      />
                    )}
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label">Card Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Main heading displayed on the card"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Card Subtitle / Tagline</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.subtitle}
                  onChange={(e) => setFormData((prev) => ({ ...prev, subtitle: e.target.value }))}
                  placeholder="Short secondary label or metric"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Badge / Category Label</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.badge}
                  onChange={(e) => setFormData((prev) => ({ ...prev, badge: e.target.value }))}
                  placeholder="Optional pill or badge text"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Icon</label>
                <select
                  className="form-control"
                  value={formData.icon}
                  onChange={(e) => setFormData((prev) => ({ ...prev, icon: e.target.value }))}
                >
                  {CARD_ICON_OPTIONS.map((iconName) => (
                    <option key={iconName} value={iconName}>
                      {iconName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Button Text</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.buttonText}
                  onChange={(e) => setFormData((prev) => ({ ...prev, buttonText: e.target.value }))}
                  placeholder="e.g. Explore Facilities"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Button Link</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.buttonLink}
                  onChange={(e) => setFormData((prev) => ({ ...prev, buttonLink: e.target.value }))}
                  placeholder="/admissions or https://..."
                />
              </div>

              {formData._kind === 'facility' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Left Specification Label</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.specLeft}
                      onChange={(e) => setFormData((prev) => ({ ...prev, specLeft: e.target.value }))}
                      placeholder="e.g. Optoma 4K Interactive Hub"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Right Specification Metric</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.specRight}
                      onChange={(e) => setFormData((prev) => ({ ...prev, specRight: e.target.value }))}
                      placeholder="e.g. 100% Digital"
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label">Display Order</label>
                <input
                  type="number"
                  className="form-control"
                  value={formData.displayOrder}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, displayOrder: Number(e.target.value) || 0 }))
                  }
                />
              </div>

              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', paddingTop: '1.5rem' }}>
                <input
                  id="cardActiveToggle"
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData((prev) => ({ ...prev, isActive: e.target.checked }))}
                />
                <label htmlFor="cardActiveToggle" style={{ fontWeight: 600, cursor: 'pointer' }}>
                  Active (Visible on Public Website)
                </label>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '0.5rem' }}>
              <label className="form-label">Short Description</label>
              <textarea
                rows={3}
                className="form-control"
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Brief text rendered inside the card..."
              />
            </div>

            <ImageInputSelector
              label="Card Image (Optional)"
              value={formData.image}
              onChange={(val) => setFormData((prev) => ({ ...prev, image: val }))}
              placeholder="Paste image path (/images/...) or upload a card image"
            />

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
                marginTop: '1.25rem',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-color)'
              }}
            >
              <button
                type="button"
                className="btn"
                style={{ backgroundColor: '#F1F5F9', color: '#0D2E4E' }}
                onClick={() => setPreviewCard(formData)}
              >
                <Eye size={16} /> Preview Card
              </button>

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn"
                  style={{ backgroundColor: '#E2E8F0', color: '#334155' }}
                  onClick={() => setShowEditorModal(false)}
                >
                  Cancel
                </button>
                {formData._kind === 'websiteCard' && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveCard('draft')}
                    className="btn"
                    style={{ backgroundColor: '#FEF3C7', color: '#92400E', fontWeight: 700 }}
                  >
                    <Save size={16} /> Save Draft
                  </button>
                )}
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveCard('publish')}
                  className="btn btn-primary"
                >
                  <Send size={16} /> {saving ? 'Saving...' : 'Publish Live'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Preview Modal */}
      {previewCard && (
        <div className="admin-modal-backdrop" onClick={() => setPreviewCard(null)}>
          <div
            className="admin-modal-content"
            style={{ maxWidth: '520px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.25rem'
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: 'var(--primary-navy)' }}>
                  Card Preview {previewCard._showingDraft ? '(Unpublished Draft)' : ''}
                </h3>
                <span style={{ fontSize: '0.82rem', color: '#64748B' }}>
                  Page: {previewCard.page} • Section: {previewCard.section}
                </span>
              </div>
              <button type="button" className="btn-icon" onClick={() => setPreviewCard(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '1rem', borderRadius: '14px', background: '#0b1017' }}>
              <CardLivePreview card={previewCard} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.25rem' }}>
              {previewCard._kind === 'websiteCard' && previewCard.hasDraft && previewCard._id && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={async () => {
                    await handlePublishSingleDraft(previewCard);
                    setPreviewCard(null);
                  }}
                >
                  <Send size={15} /> Publish Draft Live
                </button>
              )}
              <button
                type="button"
                className="btn"
                style={{ backgroundColor: '#E2E8F0', color: '#334155' }}
                onClick={() => setPreviewCard(null)}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
