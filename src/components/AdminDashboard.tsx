'use client';

import { useState, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { Registration } from '@/types';
import styles from '@/styles/AdminDashboard.module.scss';

export default function AdminDashboard() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [zoneFilter, setZoneFilter] = useState('');
  const [designationFilter, setDesignationFilter] = useState('');
  const [institutionFilter, setInstitutionFilter] = useState('');

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await fetch('/api/registrations');
      const data = await response.json();

      if (response.ok) {
        setRegistrations(data.registrations);
      } else {
        setError('Failed to fetch registrations');
      }
    } catch (err) {
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    signOut({ callbackUrl: '/' });
  };

  const handleAttendanceChange = async (id: string, session: keyof NonNullable<Registration['attendance']>, checked: boolean) => {
    // Optimistic update
    const updatedRegistrations = registrations.map(reg => {
      if (reg.id === id) {
        return {
          ...reg,
          attendance: {
            ...reg.attendance,
            [session]: checked
          } as any
        };
      }
      return reg;
    });
    setRegistrations(updatedRegistrations);

    try {
      const reg = registrations.find(r => r.id === id);
      if (!reg) return;

      const updatedAttendance = { ...reg.attendance, [session]: checked };

      await fetch('/api/registrations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, attendance: updatedAttendance })
      });
    } catch (err) {
      console.error("Failed to update attendance", err);
      // Revert on error could be implemented here
    }
  };

  const filteredRegistrations = registrations.filter((reg) => {
    const matchesSearch = reg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.mobile.includes(searchTerm);

    const matchesZone = zoneFilter ? reg.zone?.toLowerCase().includes(zoneFilter.toLowerCase()) : true;
    const matchesDesignation = designationFilter ? reg.designation === designationFilter : true;
    const matchesInstitution = institutionFilter ? reg.institution?.toLowerCase().includes(institutionFilter.toLowerCase()) : true;

    return matchesSearch && matchesZone && matchesDesignation && matchesInstitution;
  });

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const exportToCSV = (data: Registration[] = registrations) => {
    if (data.length === 0) {
      alert('No data to export');
      return;
    }

    // Define CSV headers
    const headers = [
      'Name',
      'Mobile',
      'Zone',
      'Designation',
      'Institution',
      'Registered At',
      'D1 S1 (9:30-12:30)',
      'D1 S2 (2:00-5:00)',
      'D1 S3 (7:00-9:30)',
      'D2 S1 (9:00-12:00)',
      'D2 S2 (2:00-4:30)'
    ];

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...data.map((reg) =>
        [
          `"${reg.name.replace(/"/g, '""')}"`,
          `"${reg.mobile}"`,
          `"${(reg.zone || '').replace(/"/g, '""')}"`,
          `"${(reg.designation || '').replace(/"/g, '""')}"`,
          `"${(reg.institution || '').replace(/"/g, '""')}"`,
          `"${formatDate(reg.createdAt)}"`,
          reg.attendance?.day1_session1 ? 'Yes' : 'No',
          reg.attendance?.day1_session2 ? 'Yes' : 'No',
          reg.attendance?.day1_session3 ? 'Yes' : 'No',
          reg.attendance?.day2_session1 ? 'Yes' : 'No',
          reg.attendance?.day2_session2 ? 'Yes' : 'No',
        ].join(',')
      ),
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `registrations_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportAll = () => {
    exportToCSV(registrations);
  };

  const handleExportFiltered = () => {
    exportToCSV(filteredRegistrations);
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Loading registrations...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div>
            <h1 className={styles.title}>Admin Dashboard</h1>
            <p className={styles.subtitle}>Transactional Analysis - Two Day Workshop | YES MOUNT, MONGAM</p>
          </div>
          <button onClick={handleLogout} className={styles.logoutButton}>
            Sign Out
          </button>
        </div>
      </header>

      <main className={styles.mainContent}>
        <div className={styles.stats}>
          <div className={styles.statCard}>
            <h3>Total Registrations</h3>
            <p className={styles.statNumber}>{registrations.length}</p>
          </div>
          <div className={styles.statCard}>
            <h3>Today&apos;s New Entries</h3>
            <p className={styles.statNumber}>
              {registrations.filter((reg) => {
                const today = new Date().toDateString();
                const regDate = new Date(reg.createdAt).toDateString();
                return today === regDate;
              }).length}
            </p>
          </div>
        </div>

        <div className={styles.filterSection}>
          <div className={styles.searchWrapper}>
            <input
              type="text"
              placeholder="Search by name or mobile..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.input}
              style={{ flex: 2, minWidth: '300px' }}
            />
          </div>

          <div className={styles.filterGroup}>
            <input
              type="text"
              placeholder="Filter by Zone"
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className={styles.input}
            />
            <select
              value={designationFilter}
              onChange={(e) => setDesignationFilter(e.target.value)}
              className={styles.input}
            >
              <option value="">All Designations</option>
              <option value="Director">Director</option>
              <option value="Academia">Academia</option>
              <option value="Zonal Manager">Zonal Manager</option>
              <option value="Principal">Principal</option>
              <option value="Academic Coordinator">Academic Coordinator</option>
            </select>
            <input
              type="text"
              placeholder="Filter by Institution"
              value={institutionFilter}
              onChange={(e) => setInstitutionFilter(e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.actions}>
            {(searchTerm || zoneFilter || designationFilter || institutionFilter) && (
              <button onClick={handleExportFiltered} className={`${styles.exportButton} ${styles.secondary}`}>
                Export Filtered
              </button>
            )}
            <button onClick={handleExportAll} className={`${styles.exportButton} ${styles.primary}`}>
              Export All Data
            </button>
          </div>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.tableCard}>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name / Mobile</th>
                  <th>Role & Institution</th>
                  <th>Zone</th>
                  <th>Registered</th>
                  <th>Attendance</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrations.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '4rem' }}>
                      <div style={{ color: '#94a3b8', fontStyle: 'italic' }}>No registrations found matching your criteria</div>
                    </td>
                  </tr>
                ) : (
                  filteredRegistrations.map((reg, index) => (
                    <tr key={reg.id}>
                      <td style={{ color: '#64748b', fontWeight: 500 }}>{index + 1}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span className={styles.nameCell}>{reg.name}</span>
                          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{reg.mobile}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span className={`${styles.badge} ${styles.designation}`}>{reg.designation}</span>
                          <span style={{ fontSize: '0.85rem', color: '#475569' }}>{reg.institution}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`${styles.badge} ${styles.zone}`}>{reg.zone}</span>
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>
                        {new Date(reg.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                        <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>
                          {new Date(reg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td>
                        <div className={styles.attendanceGrid}>
                          <div className={styles.attendanceRow}>
                            <span className={styles.dayLabel}>Day 1</span>
                            <div className={styles.sessionToggles}>
                              {(['day1_session1', 'day1_session2', 'day1_session3'] as const).map((session, i) => (
                                <div key={session} className={styles.sessionToggle} onClick={() => handleAttendanceChange(reg.id!, session, !reg.attendance?.[session])}>
                                  <div className={`${styles.toggleBtn} ${reg.attendance?.[session] ? styles.active : ''}`}>
                                    {reg.attendance?.[session] ? '✓' : ''}
                                  </div>
                                  <span className={styles.sessionLabel}>S{i + 1}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className={styles.attendanceRow}>
                            <span className={styles.dayLabel}>Day 2</span>
                            <div className={styles.sessionToggles}>
                              {(['day2_session1', 'day2_session2'] as const).map((session, i) => (
                                <div key={session} className={styles.sessionToggle} onClick={() => handleAttendanceChange(reg.id!, session, !reg.attendance?.[session])}>
                                  <div className={`${styles.toggleBtn} ${reg.attendance?.[session] ? styles.active : ''}`}>
                                    {reg.attendance?.[session] ? '✓' : ''}
                                  </div>
                                  <span className={styles.sessionLabel}>S{i + 1}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}