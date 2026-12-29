import React, { useMemo, useState } from 'react';
import { Calendar, Clock, FolderOpen, Inbox, Search } from 'lucide-react';
import { ACADEMIC_YEARS, PROPOSAL_SUMMARY_BY_YEAR_WAVE } from '../data/initialData';
import { CustomSelect } from '../components/ui/FormFields';

const LECTURER_PAGE_SIZE = 10;

export function RingkasanProposalPage({ waves }) {
  const [selectedYear, setSelectedYear] = useState('2026/2027');

  const waveNames = useMemo(() => {
    const names = waves
      .filter((w) => w.tahunAkademik === selectedYear)
      .map((w) => w.nama);
    // Ensure Gelombang 1 comes first if present for convenient default matching Group 5
    const sorted = [...names].sort((a, b) => a.localeCompare(b, 'id'));
    return sorted.length > 0 ? sorted : ['Gelombang 1'];
  }, [waves, selectedYear]);

  const [selectedWaveName, setSelectedWaveName] = useState('Gelombang 1');
  const activeWaveName = waveNames.includes(selectedWaveName)
    ? selectedWaveName
    : waveNames[0];

  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const selectedWaveObj = waves.find(
    (w) => w.nama === activeWaveName && w.tahunAkademik === selectedYear
  );

  const summary = PROPOSAL_SUMMARY_BY_YEAR_WAVE[selectedYear]?.[activeWaveName] || null;

  const filteredLecturers = useMemo(() => {
    if (!summary) return [];
    const q = searchQuery.trim().toLowerCase();
    return summary.dosenBelumMengajukan
      .map((name, idx) => ({ no: idx + 1, name }))
      .filter((item) => !q || item.name.toLowerCase().includes(q));
  }, [summary, searchQuery]);

  const totalLecturers = filteredLecturers.length;
  const totalPages = Math.max(1, Math.ceil(totalLecturers / LECTURER_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * LECTURER_PAGE_SIZE;
  const pageLecturers = filteredLecturers.slice(startIdx, startIdx + LECTURER_PAGE_SIZE);
  const leftCol = pageLecturers.slice(0, 5);
  const rightCol = pageLecturers.slice(5, 10);

  const rangeStart = totalLecturers === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + LECTURER_PAGE_SIZE, totalLecturers);

  const maxProdiCount = summary
    ? Math.max(...summary.topProdi.map((p) => p.count), 1)
    : 1;

  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <span className="breadcrumb-current">Ringkasan Proposal</span>
      </nav>

      <div style={{ marginBottom: 22 }}>
        <h1 className="page-title">Ringkasan Proposal</h1>
        <p className="page-subtitle">
          Pantau rekapitulasi proposal masuk per skema riset, evaluasi keaktifan program studi,
          serta daftar dosen yang belum mengajukan usulan.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="report-filter-bar">
        <div className="report-filter-item">
          <span className="report-filter-label">
            <Calendar size={16} style={{ color: 'var(--gray-700)' }} />
            <span>Tahun Akademik:</span>
          </span>
          <CustomSelect
            compact
            value={selectedYear}
            onChange={(val) => {
              setSelectedYear(val);
              setPage(1);
            }}
            options={ACADEMIC_YEARS}
            ariaLabel="Tahun Akademik"
          />
        </div>

        <div className="report-filter-divider" />

        <div className="report-filter-item">
          <span className="report-filter-label">
            <Calendar size={16} style={{ color: 'var(--gray-700)' }} />
            <span>Gelombang Pengajuan:</span>
          </span>
          <CustomSelect
            compact
            value={activeWaveName}
            onChange={(val) => {
              setSelectedWaveName(val);
              setSearchQuery('');
              setPage(1);
            }}
            options={waveNames}
            ariaLabel="Gelombang Pengajuan"
          />
        </div>
      </div>

      {!summary ? (
        /* Empty State (Group 6.png) */
        <section className="empty-state-panel">
          <div className="empty-state-icon-box">
            <FolderOpen size={26} />
          </div>
          <h2 className="empty-state-title">Belum ada proposal yang diajukan</h2>
          <p className="empty-state-desc">
            Belum ada berkas usulan penelitian yang masuk pada gelombang ini. Data ringkasan
            statistik, peringkat keaktifan program studi, dan sebaran skema akan otomatis
            ditampilkan setelah proposal mulai diajukan oleh dosen.
          </p>
          <div
            className="empty-state-status-pill"
            style={
              selectedWaveObj?.status === 'Ditutup'
                ? {
                    backgroundColor: '#eef2f6',
                    borderColor: 'var(--gray-200)',
                    color: 'var(--blue-500)',
                  }
                : undefined
            }
          >
            <Clock size={14} />
            <span>
              Status Periode:{' '}
              {selectedWaveObj?.status === 'Ditutup'
                ? 'Gelombang Pengajuan Ditutup'
                : 'Gelombang Pengajuan Terbuka (Aktif)'}
            </span>
          </div>
        </section>
      ) : (
        /* Populated Dashboard (Group 5.png) */
        <>
          <div className="report-proposal-grid">
            {/* Left column */}
            <div className="report-left-stack">
              <section className="report-card total-proposal-card">
                <div className="total-proposal-icon">
                  <Inbox size={26} />
                </div>
                <div>
                  <div className="total-proposal-overline">TOTAL PROPOSAL MASUK</div>
                  <div className="total-proposal-value-row">
                    <span className="total-proposal-number">{summary.totalProposal}</span>
                    <span className="total-proposal-unit">Proposal Terdaftar</span>
                  </div>
                </div>
              </section>

              <section className="report-card" style={{ flex: 1 }}>
                <h2 className="form-card-title">Jumlah Proposal per Skema</h2>
                <p className="form-card-subtitle">Komposisi usulan dari 3 skema hibah riset</p>

                <div className="progress-section-list">
                  <div>
                    <div className="progress-row-head">
                      <span className="progress-row-label is-total">DISTRIBUSI TOTAL</span>
                      <span style={{ fontWeight: 700, color: 'var(--primary-800)' }}>
                        {summary.totalProposal} Proposal
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: '100%', backgroundColor: 'var(--primary-800)' }}
                      />
                    </div>
                  </div>

                  {summary.skema.map((item) => {
                    const pct = Math.round((item.count / summary.totalProposal) * 100);
                    return (
                      <div key={item.label}>
                        <div className="progress-row-head">
                          <span className="progress-row-label">
                            <span
                              className="progress-dot"
                              style={{ backgroundColor: item.color }}
                            />
                            <span>{item.label}</span>
                          </span>
                          <span style={{ fontWeight: 600, color: item.color }}>
                            {item.count} Proposal
                          </span>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{ width: `${pct}%`, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Right column: Keaktifan Program Studi */}
            <section className="report-card">
              <h2 className="form-card-title">Keaktifan Program Studi (Ranking Komparatif)</h2>
              <p className="form-card-subtitle">
                Analisis perbandingan frekuensi usulan proposal masuk antar program studi
              </p>

              <div className="ranking-columns">
                {/* Top 4 */}
                <div>
                  <div className="ranking-col-head">
                    <span className="ranking-col-title">
                      <span
                        className="progress-dot"
                        style={{ backgroundColor: 'var(--primary-500)' }}
                      />
                      <span>PRODI PALING AKTIF</span>
                    </span>
                    <span className="ranking-chip is-top">Top 4</span>
                  </div>

                  {summary.topProdi.map((item) => (
                    <div key={item.name} className="ranking-item">
                      <div className="ranking-item-head">
                        <div className="ranking-item-left">
                          <span className="rank-tag is-top">#{item.rank}</span>
                          <span className="rank-prodi-name">{item.name}</span>
                        </div>
                        <span className="rank-count is-top">{item.count} Usulan</span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${(item.count / maxProdiCount) * 100}%`,
                            backgroundColor: 'var(--primary-500)',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom 4 */}
                <div>
                  <div className="ranking-col-head">
                    <span className="ranking-col-title">
                      <span
                        className="progress-dot"
                        style={{ backgroundColor: 'var(--yellow-500)' }}
                      />
                      <span>PRODI PALING TIDAK AKTIF</span>
                    </span>
                    <span className="ranking-chip is-bottom">Bottom 4</span>
                  </div>

                  {summary.bottomProdi.map((item) => (
                    <div key={item.name} className="ranking-item">
                      <div className="ranking-item-head">
                        <div className="ranking-item-left">
                          <span className="rank-tag is-bottom">#{item.rank}</span>
                          <span className="rank-prodi-name">{item.name}</span>
                        </div>
                        <span className="rank-count is-bottom">{item.count} Usulan</span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${(item.count / maxProdiCount) * 100}%`,
                            backgroundColor: 'var(--yellow-500)',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Bottom Card: Daftar Dosen yang Belum Mengajukan Proposal */}
          <section className="table-card">
            <div className="lecturer-card-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h2 className="form-card-title">
                    Daftar Dosen yang Belum Mengajukan Proposal
                  </h2>
                  <span className="count-pill-amber">
                    {summary.dosenBelumMengajukan.length} Dosen
                  </span>
                </div>
                <p className="form-card-subtitle">
                  Daftar tenaga pengajar aktif ber-NIDN yang belum mengajukan usulan proposal pada
                  periode ini.
                </p>
              </div>

              <div className="search-input-wrap">
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--gray-600)',
                  }}
                />
                <input
                  type="text"
                  className="search-input"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Cari nama dosen..."
                />
              </div>
            </div>

            {pageLecturers.length === 0 ? (
              <div className="table-empty">
                Tidak ada nama dosen yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div className="dual-table-grid">
                <div className="mini-table-wrap">
                  <table className="mini-table">
                    <thead>
                      <tr>
                        <th>NO</th>
                        <th>NAMA DOSEN</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leftCol.map((row) => (
                        <tr key={row.no}>
                          <td>{row.no}</td>
                          <td>{row.name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {rightCol.length > 0 && (
                  <div className="mini-table-wrap">
                    <table className="mini-table">
                      <thead>
                        <tr>
                          <th>NO</th>
                          <th>NAMA DOSEN</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rightCol.map((row) => (
                          <tr key={row.no}>
                            <td>{row.no}</td>
                            <td>{row.name}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            <div className="table-footer">
              <div className="table-footer-info">
                Menampilkan{' '}
                <strong>
                  {rangeStart} - {rangeEnd}
                </strong>{' '}
                dari <strong>{totalLecturers}</strong> dosen
              </div>

              <div className="pagination">
                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Sebelumnya
                </button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
                  <button
                    key={num}
                    type="button"
                    className={`page-btn ${num === currentPage ? 'is-active' : ''}`}
                    onClick={() => setPage(num)}
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
