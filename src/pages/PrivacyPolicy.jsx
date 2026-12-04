import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import SEO from '../components/SEO';
import { SCHOOL_CONFIG } from '../data/config';

export default function PrivacyPolicy() {
  return (
    <div className="privacy-policy-page">
      <SEO
        title="Privacy Policy | Maharana Pratap Science Academy (MPSA)"
        description="Privacy policy and data handling guidelines for Maharana Pratap Science Academy Inter College (MPSA School), Jalaun."
        canonicalUrl="/privacy-policy"
      />
      <div className="privacy-policy-container">
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            color: '#f2ca50',
            fontSize: '0.88rem',
            fontWeight: 600,
            marginBottom: '1.5rem',
            minHeight: '44px'
          }}
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="privacy-policy-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#f2ca50', marginBottom: '0.75rem' }}>
            <ShieldCheck size={20} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
              Official School Policy
            </span>
          </div>

          <h1 className="privacy-policy-title">
            Privacy Policy
          </h1>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', color: '#cbd5e1', lineHeight: 1.75, fontSize: '0.96rem' }}>
            <p>
              <strong>{SCHOOL_CONFIG.fullName}</strong> ({SCHOOL_CONFIG.shortName}) respects the privacy of parents, guardians, students, faculty members, and visitors using our official website.
            </p>
            <p>
              Information submitted through admission or contact inquiry channels (such as student name, parent name, phone number, email address, and message details) is used solely by authorized school administration to respond to academic or admission inquiries.
            </p>
            <p>
              We do not sell or distribute parent or student contact records to third parties. For questions regarding school records or website administration, please contact{' '}
              <a href={`mailto:${SCHOOL_CONFIG.emailGeneral}`} style={{ color: '#f2ca50', textDecoration: 'underline' }}>
                {SCHOOL_CONFIG.emailGeneral}
              </a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
