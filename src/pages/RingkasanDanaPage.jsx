import React, { useMemo, useState } from 'react';
import { FileX2 } from 'lucide-react';
import {
  ACADEMIC_YEARS,
  DANA_SUMMARY_BY_YEAR_WAVE,
  formatNumberId,
  formatRupiah,
} from '../data/initialData';
import { SelectInput } from '../components/ui/FormFields';

const STATUS_TABS = ['Semua', 'Diajukan', 'Dalam Review', 'Diterima', 'Ditolak'];
const PRODI_PAGE_SIZE = 6;

const EMPTY_BUCKET = {
  total: 0,
  dasar: 0,
  terapan: 0,
  pengembangan: 0,
  prodi: [],
};

export function RingkasanDanaPage({ waves }) {
  const [selectedYear, setSelectedYear] = useState('2026/2027');

  const waveNames = useMemo(() => {
    const names = waves
      .filter((w) => w.tahunAkademik === selectedYear)
      .map((w) => w.nama);
    const sorted = [...names].sort((a, b) => a.localeCompare(b, 'id'));
    return sorted.length > 0 ? sorted : ['Gelombang 1'];
  }, [waves, selectedYear]);

  const [selectedWaveName, setSelectedWaveName] = useState('Gelombang 1');
  const activeWaveName = waveNames.includes(selectedWaveName)
    ? selectedWaveName
    : waveNames[0];

  const [statusFilter, setStatusFilter] = useState('Semua');
  const [page, setPage] = useState(1);

  const bucket =
    DANA_SUMMARY_BY_YEAR_WAVE[selectedYear]?.[activeWaveName]?.[statusFilter] ||
    EMPTY_BUCKET;

  const totalProdi = bucket.prodi.length;
  const totalPages = Math.max(1, Math.ceil(totalProdi / PRODI_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PRODI_PAGE_SIZE;
  const pageProdi = bucket.prodi.slice(startIdx, startIdx + PRODI_PAGE_SIZE);
  const rangeStart = totalProdi === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + PRODI_PAGE_SIZE, totalProdi);

  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <span className="breadcrumb-current">Ringkasan Dana Penelitian</span>
      </nav>

      <div style={{ marginBottom: 22 }}>
        <h1 className="page-title">Ringkasan Dana Penelitian</h1>
        <p className="page-subtitle">
          Rekapitulasi kebutuhan anggaran, total kebutuhan dana penelitian per skema riset, dan
          sebaran dana per program studi secara real-time.
        </p>
      </div>

      {/* Filter Card */}
      <section className="dana-filter-card">
        <div className="dana-filter-top">
          <SelectInput
            id="dana-year"
            label="TAHUN AKADEMIK"
            value={selectedYear}
            onChange={(val) => {
              setSelectedYear(val);
              setPage(1);
            }}
            options={ACADEMIC_YEARS}
          />
          <SelectInput
            id="dana-wave"
            label="GELOMBANG PENGAJUAN"
            value={activeWaveName}
            onChange={(val) => {
              setSelectedWaveName(val);
              setPage(1);
            }}
            options={waveNames}
          />
        </div>

        <div className="status-pill-tabs" role="tablist" aria-label="Filter Status Proposal">
          <span className="status-tab-label">Status Proposal:</span>
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab}
              className={`status-tab-btn ${statusFilter === tab ? 'is-active' : ''}`}
              onClick={() => {
                setStatusFilter(tab);
                setPage(1);
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      {/* KPI Row (Group 7, 8, 9) */}
      <div className="dana-kpi-layout">
        <div className="dana-total-hero">
          <div className="dana-hero-label">TOTAL KEBUTUHAN DANA</div>
          <div>
            <div className="dana-hero-amount">
              <span className="dana-hero-rp">Rp</span>
              <span className="dana-hero-num">{formatNumberId(bucket.total)}</span>
            </div>
            <div className="dana-hero-bar" />
          </div>
          <div className="dana-hero-sub">Akumulasi Kebutuhan Seluruh Skema Riset</div>
        </div>

        <div className="dana-schemes-col">
          <div className="dana-schemes-heading">TOTAL DANA PENELITIAN PER SKEMA</div>
          <div className="dana-schemes-grid">
            <div className="dana-scheme-card">
              <div className="dana-scheme-label">DANA SKEMA DASAR</div>
              <div className={`dana-scheme-value ${bucket.dasar === 0 ? 'is-zero' : ''}`}>
                {formatRupiah(bucket.dasar)}
              </div>
              <div
                className="dana-scheme-bar"
                style={{ backgroundColor: 'var(--primary-800)' }}
              />
            </div>

            <div className="dana-scheme-card">
              <div className="dana-scheme-label">DANA SKEMA TERAPAN</div>
              <div className={`dana-scheme-value ${bucket.terapan === 0 ? 'is-zero' : ''}`}>
                {formatRupiah(bucket.terapan)}
              </div>
              <div
                className="dana-scheme-bar"
                style={{ backgroundColor: 'var(--primary-500)' }}
              />
            </div>

            <div className="dana-scheme-card">
              <div className="dana-scheme-label">DANA SKEMA PENGEMBANGAN</div>
              <div
                className={`dana-scheme-value ${
                  bucket.pengembangan === 0 ? 'is-zero' : ''
                }`}
              >
                {formatRupiah(bucket.pengembangan)}
              </div>
              <div
                className="dana-scheme-bar"
                style={{ backgroundColor: 'var(--primary-200)' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Table Card: Sebaran Dana per Program Studi */}
      <section className="table-card">
        <div style={{ padding: '22px 24px 18px' }}>
          <h2 className="form-card-title">Sebaran Dana per Program Studi</h2>
          <p className="form-card-subtitle">
            Distribusi pembiayaan riset lintas fakultas dan konsentrasi keilmuan usulan terpilih.
          </p>
        </div>

        {totalProdi === 0 ? (
          <div
            style={{
              borderTop: '1px solid var(--gray-100)',
              padding: '64px 24px',
              textAlign: 'center',
            }}
          >
            <div className="empty-state-icon-circle">
              <FileX2 size={24} />
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--blue-900)' }}>
              Belum ada data proposal
            </h3>
            <p
              style={{
                fontSize: 13.5,
                color: 'var(--gray-700)',
                maxWidth: 460,
                margin: '8px auto 0',
                lineHeight: 1.55,
              }}
            >
              Tidak ada proposal dengan status {statusFilter} pada Gelombang tahun akademik{' '}
              {selectedYear}. Coba ubah filter atau pilih status lain.
            </p>
          </div>
        ) : (
          <div style={{ padding: '0 24px 12px' }}>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="align-left">PROGRAM STUDI</th>
                    <th className="align-right">SEBARAN DANA PER PRODI</th>
                  </tr>
                </thead>
                <tbody>
                  {pageProdi.map((row) => (
                    <tr key={row.name}>
                      <td className="align-left cell-strong" style={{ padding: '18px 24px' }}>
                        {row.name}
                      </td>
                      <td className="align-right cell-strong" style={{ padding: '18px 24px' }}>
                        {formatRupiah(row.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="table-footer">
          <div className="table-footer-info">
            {totalProdi === 0 ? (
              <>
                Menampilkan <strong>0</strong> dari <strong>0</strong> program studi
              </>
            ) : (
              <>
                Menampilkan{' '}
                <strong>
                  {rangeStart} - {rangeEnd}
                </strong>{' '}
                dari <strong>{totalProdi}</strong> program studi
              </>
            )}
          </div>

          {totalProdi > 0 && (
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
          )}
        </div>
      </section>
    </div>
  );
}
