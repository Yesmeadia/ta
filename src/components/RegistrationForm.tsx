'use client';

import { useState } from 'react';
import { FormData } from '@/types';
import styles from '@/styles/RegistrationForm.module.scss';

interface RegistrationFormProps {
  onSuccess: (name: string) => void;
}

export default function RegistrationForm({ onSuccess }: RegistrationFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    mobile: '',
    zone: '',
    designation: '',
    institution: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.name || !formData.mobile || !formData.zone || !formData.designation || !formData.institution) {
      setError('All fields are required');
      setLoading(false);
      return;
    }

    if (!/^\d{10}$/.test(formData.mobile)) {
      setError('Please enter a valid 10-digit mobile number');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Registration failed');
        setLoading(false);
        return;
      }

      // const data = await response.json(); // Unused variable
      onSuccess(formData.name);
      setFormData({ name: '', mobile: '', zone: '', designation: '', institution: '' });
    } catch (err) {
      console.error('Error:', err);
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.formCard}>
        <div className={styles.formCardTop}>
          {/* Decorative circles */}
          <div className={styles.decorativeCircles}>
            <span className={`${styles.circle} ${styles.circle1}`}></span>
            <span className={`${styles.circle} ${styles.circle2}`}></span>
            <span className={`${styles.circle} ${styles.circle3}`}></span>
          </div>

          <div className={styles.formCardContent}>
            {/* Logo - visible only on mobile */}
            <div className={styles.logoContainer}>
              <img
                src="/images/w_logo.png"
                alt="YES Logo"
                className={styles.logo}
              />
            </div>

            <h1 className={styles.title}>Transactional Analysis</h1>
            <p className={styles.subtitle}>Two Day Workshop</p>

            <div style={{ margin: '1rem 0', textAlign: 'center', color: '#e2e8f0' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#60a5fa' }}>01, 02 FEB. 2026</div>
              <div style={{ fontSize: '0.9rem', marginTop: '0.25rem', letterSpacing: '1px' }}>YES MOUNT, MONGAM</div>
            </div>

            <div style={{ marginBottom: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <img
                src="/images/Y-KNOT.png"
                alt="Y-KNOT"
                style={{ width: '160px', height: 'auto', marginBottom: '0.5rem', filter: 'brightness(0) invert(1)' }}
              />
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', maxWidth: '320px', margin: '0 auto', lineHeight: '1.4', fontWeight: '500' }}>
                Yesians&apos; Keystone in Nurturing Outstanding Teachers
              </p>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="name" className={styles.label}>
                  Full Name <span className={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="mobile" className={styles.label}>
                  Mobile Number <span className={styles.required}>*</span>
                </label>
                <input
                  type="tel"
                  id="mobile"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="zone" className={styles.label}>
                  Zone <span className={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  id="zone"
                  name="zone"
                  value={formData.zone}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Enter your zone"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="designation" className={styles.label}>
                  Designation <span className={styles.required}>*</span>
                </label>
                <select
                  id="designation"
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  className={styles.input}
                  required
                >
                  <option value="" disabled>Select Designation</option>
                  <option value="Director">Director</option>
                  <option value="Academia">Academia</option>
                  <option value="Zonal Manager">Zonal Manager</option>
                  <option value="Principal">Principal</option>
                  <option value="Academic Coordinator">Academic Coordinator</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="institution" className={styles.label}>
                  Institution Name <span className={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  id="institution"
                  name="institution"
                  value={formData.institution}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Enter institution name"
                  required
                />
              </div>

              {error && <div className={styles.error}>{error}</div>}

              <button
                type="submit"
                className={styles.submitButton}
                disabled={loading}
              >
                {loading ? 'Registering...' : 'Register Now'}
              </button>
            </form>
          </div>

          {/* New styles don't use waveBottom or formCardBottom, so they are removed for cleaner DOM */}
        </div>
      </div>
    </div>
  );
}