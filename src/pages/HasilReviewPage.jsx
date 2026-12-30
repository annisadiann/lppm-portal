import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Gavel,
  HelpCircle,
  MessageSquareText,
  Save,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { INITIAL_HASIL_REVIEW } from '../data/hasilReviewData';
import { Button } from '../components/ui/Primitives';
import { CustomSelect } from '../components/ui/FormFields';
import '../styles/hasilReview.css';

const STORAGE_HASIL_REVIEW = 'lppm_portal_hasil_review_v1';
const PAGE_SIZE = 4;

function loadHasilReview() {
  try {
    const raw = localStorage.getItem(STORAGE_HASIL_REVIEW);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_HASIL_REVIEW;
}

function getStatusPillClass(status) {
  if (status === 'Selesai Tuntas' || status === 'Tuntas') return 'hr-status-pill is-done';
  if (status === 'Tidak Selesai' || status === 'Tidak Tuntas') return 'hr-status-pill is-failed';
  return 'hr-status-pill is-waiting';
}

function getAvailabilityRule(item) {
  const hasReports = Boolean(item.laporanKemajuan && item.laporanAkhir);
  const hasLuaran = item.luaranWajib === 'Ada';

  if (hasReports && hasLuaran) {
    return {
      caseKey: 'full',
      helperText: 'Laporan dan luaran tersedia. Semua pilihan status dapat dipilih.',
      canTuntas: true,
      canTidakTuntas: true,
      defaultStatus: 'Selesai Tuntas',
    };
  }
  if (hasReports && !hasLuaran) {
    return {
      caseKey: 'no-luaran',
      helperText: 'Laporan tersedia, luaran belum ada. Selesai Tuntas tidak dapat dipilih.',
      canTuntas: false,
      canTidakTuntas: true,
      defaultStatus: 'Selesai Tidak Tuntas',
    };
  }
  return {
    caseKey: 'missing-all',
    helperText: 'Laporan dan luaran belum tersedia. Status otomatis: Tidak Selesai.',
    canTuntas: false,
    canTidakTuntas: false,
    defaultStatus: 'Tidak Selesai',
  };
}

export function HasilReviewPage({ onNotify }) {
  const [items, setItems] = useState(loadHasilReview);
  const [activeItemId, setActiveItemId] = useState(null);
  const [highlightedId, setHighlightedId] = useState('hr-1');

  const [search, setSearch] = useState('');
  const [schemeFilter, setSchemeFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [yearFilter, setYearFilter] = useState('Semua');
  const [page, setPage] = useState(1);

  const [advOpen, setAdvOpen] = useState(false);
  const [draftYear, setDraftYear] = useState('Semua');
  const advRef = useRef(null);

  const [selectedStatus, setSelectedStatus] = useState('Selesai Tuntas');
  const [adminNote, setAdminNote] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HASIL_REVIEW, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (advRef.current && !advRef.current.contains(e.target)) {
        setAdvOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const activeItem = items.find((i) => i.id === activeItemId) || null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.shortTitle.toLowerCase().includes(q) ||
        item.dosen.toLowerCase().includes(q);
      const matchScheme = schemeFilter === 'Semua' || item.skema === schemeFilter;
      const matchStatus = statusFilter === 'Semua' || item.statusPenelitian === statusFilter;
      const matchYear = yearFilter === 'Semua' || item.tahun === yearFilter;
      return matchSearch && matchScheme && matchStatus && matchYear;
    });
  }, [items, search, schemeFilter, statusFilter, yearFilter]);

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);
  const rangeStart = totalItems === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + PAGE_SIZE, totalItems);

  const openDetail = (item) => {
    const rule = getAvailabilityRule(item);
    const validInitial =
      item.statusPenelitian === 'Selesai Tuntas' && rule.canTuntas
        ? 'Selesai Tuntas'
        : item.statusPenelitian === 'Selesai Tidak Tuntas' && rule.canTidakTuntas
        ? 'Selesai Tidak Tuntas'
        : item.statusPenelitian === 'Tidak Selesai'
        ? 'Tidak Selesai'
        : rule.defaultStatus;

    setSelectedStatus(validInitial);
    setAdminNote(item.catatanAdmin || '');
    setActiveItemId(item.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmSave = () => {
    if (!activeItem) return;

    setItems((prev) =>
      prev.map((row) =>
        row.id === activeItem.id
          ? {
              ...row,
              statusPenelitian: selectedStatus,
              catatanAdmin: adminNote.trim(),
            }
          : row
      )
    );
    setHighlightedId(activeItem.id);
    const savedCode = activeItem.code;
    const savedStatus = selectedStatus;
    setConfirmOpen(false);
    setActiveItemId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (typeof onNotify === 'function') {
      onNotify(
        'BERHASIL',
        `${savedCode} ditetapkan ${savedStatus}. Status terbaru dapat dilihat pada akun Dosen.`
      );
    }
  };

  const handleDownload = (fileName) => {
    if (typeof onNotify === 'function') {
      onNotify('Mengunduh Laporan', `File ${fileName} sedang diunduh.`);
    }
  };

  // =========================================================================
  // DETAIL VIEW: Penetapan Status Akhir Penelitian
  // =========================================================================
  if (activeItem) {
    const rule = getAvailabilityRule(activeItem);
    const hasAkhir = Boolean(activeItem.laporanAkhir);
    const hasKemajuan = Boolean(activeItem.laporanKemajuan);
    const hasLuaran = activeItem.luaranWajib === 'Ada';
    const isValid = activeItem.keabsahan === 'Valid';

    const statusOptions = [
      {
        value: 'Selesai Tuntas',
        enabled: rule.canTuntas,
        desc: rule.canTuntas
          ? 'Laporan dan luaran tersedia.'
          : rule.caseKey === 'no-luaran'
          ? 'Nonaktif: luaran belum tersedia.'
          : 'Nonaktif: laporan dan luaran belum ada.',
      },
      {
        value: 'Selesai Tidak Tuntas',
        enabled: rule.canTidakTuntas,
        desc: rule.canTidakTuntas
          ? rule.caseKey === 'no-luaran'
            ? 'Laporan ada; luaran belum terpenuhi.'
            : 'Masih ada target atau luaran belum terpenuhi.'
          : 'Nonaktif: laporan dan luaran belum ada.',
      },
      {
        value: 'Tidak Selesai',
        enabled: true,
        desc:
          rule.caseKey === 'missing-all'
            ? 'Dipilih otomatis oleh sistem.'
            : 'Penelitian belum dapat diselesaikan.',
      },
    ];

    const statusToneClass =
      selectedStatus === 'Selesai Tuntas'
        ? 'is-done'
        : selectedStatus === 'Selesai Tidak Tuntas'
        ? 'is-incomplete'
        : 'is-failed';

    const modalStatusClass = `hr-modal-status-text ${statusToneClass}`;

    return (
      <div className="page-container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <button
            type="button"
            className="breadcrumb-link"
            onClick={() => setActiveItemId(null)}
          >
            Review &amp; Penilaian
          </button>
          <span className="breadcrumb-sep">&rsaquo;</span>
          <span className="breadcrumb-current">Penetapan Status Akhir Penelitian</span>
        </nav>

        <div className="hr-detail-head">
          <button
            type="button"
            className="hr-back-btn"
            aria-label="Kembali ke Hasil Review Penelitian"
            onClick={() => setActiveItemId(null)}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="page-title">Penetapan Status Akhir Penelitian</h1>
            <p className="page-subtitle">
              Verifikasi kelengkapan berkas luaran dan penetapan status kelulusan akhir kegiatan
              riset.
            </p>
          </div>
        </div>

        <section className="hr-summary-card">
          <div className="hr-section-micro">JUDUL PENELITIAN</div>
          <h2 className="hr-summary-title">{activeItem.title}</h2>
          <div className="hr-summary-meta">
            Ketua Peneliti: <strong>{activeItem.dosen}</strong> &nbsp;&bull;&nbsp; Skema:{' '}
            <strong>{activeItem.skemaLabel}</strong> &nbsp;&bull;&nbsp; Bidang Fokus:{' '}
            <strong>{activeItem.bidangFokus}</strong>
          </div>
        </section>

        <div className="hr-detail-grid">
          <div>
            <section className="hr-card">
              <div className="hr-card-head">
                <div className="hr-card-title-wrap">
                  <CheckCircle2 size={18} color="var(--primary-800)" />
                  <h3 className="hr-card-title">Verifikasi Berkas</h3>
                </div>
                <span className="hr-count-chip">4 DOKUMEN WAJIB</span>
              </div>

              <div className="hr-verify-row">
                <div className="hr-verify-left">
                  <FileText size={16} color="var(--gray-600)" />
                  <span>Laporan Akhir</span>
                </div>
                <span className={`hr-verify-badge ${hasAkhir ? 'is-ok' : 'is-missing'}`}>
                  {hasAkhir ? 'Tersedia' : 'Belum ada'}
                </span>
              </div>

              <div className="hr-verify-row">
                <div className="hr-verify-left">
                  <ClipboardCheck size={16} color="var(--gray-600)" />
                  <span>Luaran Wajib</span>
                </div>
                <span
                  className={`hr-verify-badge ${
                    hasLuaran
                      ? 'is-ok'
                      : rule.caseKey === 'no-luaran'
                      ? 'is-warn'
                      : 'is-missing'
                  }`}
                >
                  {hasLuaran ? 'Terpenuhi' : 'Belum ada'}
                </span>
              </div>

              <div className="hr-verify-row">
                <div className="hr-verify-left">
                  <FileCheck2 size={16} color="var(--gray-600)" />
                  <span>Keabsahan Berkas</span>
                </div>
                <span className={`hr-verify-badge ${isValid ? 'is-ok' : 'is-warn'}`}>
                  {isValid ? 'Valid' : 'Belum valid'}
                </span>
              </div>

              <div className="hr-verify-row">
                <div className="hr-verify-left">
                  <FileText size={16} color="var(--gray-600)" />
                  <span>Laporan Kemajuan</span>
                </div>
                <span className={`hr-verify-badge ${hasKemajuan ? 'is-ok' : 'is-missing'}`}>
                  {hasKemajuan ? 'Tersedia' : 'Belum ada'}
                </span>
              </div>
            </section>

            <section className="hr-card">
              <div className="hr-card-head">
                <div className="hr-card-title-wrap">
                  <MessageSquareText size={18} color="var(--primary-800)" />
                  <div>
                    <h3 className="hr-card-title">Evaluasi Reviewer</h3>
                    <div className="hr-card-sub">Hasil Penilaian &amp; Rekomendasi Tim Reviewer</div>
                  </div>
                </div>
                <BarChart3 size={18} color="var(--gray-500)" />
              </div>

              <div className="hr-section-micro">HASIL SKOR PENILAIAN</div>
              <div className="hr-score-box">
                <span className="hr-score-box-label">Skor Akhir Gabungan</span>
                <span className="hr-score-box-val">{activeItem.skor}</span>
              </div>

              <div className="hr-section-micro">CATATAN REVIEWER</div>
              <div className="hr-reviewer-note-box">{activeItem.catatanReviewer}</div>
            </section>
          </div>

          <aside className="hr-card">
            <div className="hr-card-head">
              <div className="hr-card-title-wrap">
                <Gavel size={18} color="var(--primary-800)" />
                <h3 className="hr-card-title">Penetapan Keputusan Akhir</h3>
              </div>
            </div>

            <div className="hr-section-micro">STATUS PENELITIAN</div>
            <p className="hr-decision-helper">{rule.helperText}</p>

            <div className="hr-radio-list" role="radiogroup" aria-label="Status Penelitian">
              {statusOptions.map((opt) => {
                const isSelected = selectedStatus === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={!opt.enabled}
                    className={`hr-radio-card ${isSelected ? 'is-selected' : ''} ${
                      !opt.enabled ? 'is-disabled' : ''
                    }`}
                    onClick={() => opt.enabled && setSelectedStatus(opt.value)}
                  >
                    <span className="hr-radio-dot" aria-hidden="true" />
                    <div>
                      <div className="hr-radio-title">{opt.value}</div>
                      <div className="hr-radio-desc">{opt.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <label className="hr-section-micro" htmlFor="hr-admin-note" style={{ display: 'block' }}>
              CATATAN PENETAPAN ADMIN (OPSIONAL)
            </label>
            <textarea
              id="hr-admin-note"
              className="hr-note-textarea"
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Tuliskan catatan penetapan status penelitian..."
            />

            <div className="hr-decision-actions">
              <Button variant="secondary" size="sm" onClick={() => setActiveItemId(null)}>
                <X size={14} />
                <span>BATAL</span>
              </Button>
              <Button variant="primary" size="sm" onClick={() => setConfirmOpen(true)}>
                <Save size={14} />
                <span>SIMPAN</span>
              </Button>
            </div>
          </aside>
        </div>

        {/* Modal Konfirmasi Status Penelitian */}
        {confirmOpen && (
          <div
            className="hr-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hr-confirm-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setConfirmOpen(false);
            }}
          >
            <div className="hr-modal-card">
              <div className="hr-modal-head">
                <div className="hr-modal-title-wrap">
                  <span className="hr-modal-icon-box" aria-hidden="true">
                    <HelpCircle size={18} />
                  </span>
                  <h2 className="hr-modal-title" id="hr-confirm-title">
                    Konfirmasi Status Penelitian
                  </h2>
                </div>
                <button
                  type="button"
                  className="hr-modal-close"
                  aria-label="Tutup dialog"
                  onClick={() => setConfirmOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>

              <p style={{ fontSize: 13.5, color: 'var(--gray-700)', lineHeight: 1.5 }}>
                Apakah Anda yakin ingin menyimpan status akhir penelitian ini?
              </p>

              <div className={`hr-modal-summary ${statusToneClass}`}>
                <div className="hr-modal-summary-label">Status Penelitian</div>
                <div className={modalStatusClass}>{selectedStatus}</div>
                <div className="hr-modal-code">
                  {activeItem.shortTitle} &bull; {activeItem.code}
                </div>
              </div>

              <div className="hr-modal-actions">
                <Button variant="secondary" size="sm" onClick={() => setConfirmOpen(false)}>
                  Batal
                </Button>
                <Button variant="primary" size="sm" onClick={handleConfirmSave}>
                  Ya
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // LIST VIEW: Hasil Review Penelitian
  // =========================================================================
  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <span className="breadcrumb-link" style={{ cursor: 'default' }}>
          Review &amp; Penilaian
        </span>
        <span className="breadcrumb-sep">&rsaquo;</span>
        <span className="breadcrumb-current">Hasil Review Penelitian</span>
      </nav>

      <div className="page-header-row" style={{ marginBottom: 18 }}>
        <div>
          <h1 className="page-title">Hasil Review Penelitian</h1>
          <p className="page-subtitle">
            Rekapitulasi nilai dan status kelayakan serta monitoring hasil penilaian reviewer atas
            kegiatan penelitian berjalan.
          </p>
        </div>
      </div>

      <section className="table-card" aria-label="Hasil Review Penelitian">
        <div className="hr-toolbar">
          <div className="hr-search-wrap">
            <Search size={15} className="hr-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="hr-search-input"
              placeholder="Cari penelitian..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Cari penelitian"
            />
          </div>

          <div className="hr-filters-right">
            <div className="filter-group">
              <label htmlFor="hr-filter-skema" className="filter-label">
                SKEMA:
              </label>
              <CustomSelect
                id="hr-filter-skema"
                compact
                value={schemeFilter}
                onChange={(val) => {
                  setSchemeFilter(val);
                  setPage(1);
                }}
                options={['Semua', 'Dasar', 'Terapan', 'Pengembangan']}
                ariaLabel="Filter Skema"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="hr-filter-status" className="filter-label">
                STATUS:
              </label>
              <CustomSelect
                id="hr-filter-status"
                compact
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setPage(1);
                }}
                options={[
                  'Semua',
                  'Menunggu',
                  'Selesai Tuntas',
                  'Selesai Tidak Tuntas',
                  'Tidak Selesai',
                ]}
                ariaLabel="Filter Status"
              />
            </div>

            <div className="hr-adv-wrap" ref={advRef}>
              <Button
                variant="secondary"
                size="sm"
                style={{ height: 36 }}
                onClick={() => {
                  setDraftYear(yearFilter);
                  setAdvOpen((prev) => !prev);
                }}
              >
                <SlidersHorizontal size={14} />
                <span>Filter Lanjutan</span>
              </Button>

              {advOpen && (
                <div className="hr-adv-popover">
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--blue-800)' }}>
                    Filter Lanjutan
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--gray-700)', marginBottom: 6 }}>
                      Tahun Akademik
                    </div>
                    <CustomSelect
                      id="hr-adv-year"
                      compact
                      value={draftYear}
                      onChange={setDraftYear}
                      options={['Semua', '2026/2027', '2025/2026']}
                      ariaLabel="Filter Tahun Akademik"
                    />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 8,
                      paddingTop: 8,
                      borderTop: '1px solid var(--gray-100)',
                    }}
                  >
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSearch('');
                        setSchemeFilter('Semua');
                        setStatusFilter('Semua');
                        setYearFilter('Semua');
                        setDraftYear('Semua');
                        setPage(1);
                        setAdvOpen(false);
                      }}
                    >
                      Reset
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setYearFilter(draftYear);
                        setPage(1);
                        setAdvOpen(false);
                      }}
                    >
                      Terapkan
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table hr-table">
            <thead>
              <tr>
                <th style={{ width: '25%' }}>JUDUL PENELITIAN</th>
                <th>
                  HASIL SKOR
                  <br />
                  PENILAIAN
                </th>
                <th>
                  LAPORAN
                  <br />
                  KEMAJUAN
                </th>
                <th>
                  LAPORAN
                  <br />
                  AKHIR
                </th>
                <th>
                  LUARAN
                  <br />
                  WAJIB
                </th>
                <th>
                  STATUS
                  <br />
                  PENELITIAN
                </th>
                <th>AKSI</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="table-empty">
                    Tidak ada hasil review penelitian yang cocok dengan filter yang dipilih.
                  </td>
                </tr>
              ) : (
                pageItems.map((item) => (
                  <tr
                    key={item.id}
                    className={item.id === highlightedId ? 'is-hr-active' : ''}
                  >
                    <td>
                      <div className="hr-title">{item.shortTitle}</div>
                      <div className="hr-dosen">{item.dosen}</div>
                    </td>
                    <td>
                      <span
                        className={`hr-score-pill ${item.skor >= 75 ? 'is-high' : 'is-low'}`}
                      >
                        {item.skor} / 100
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="hr-dl-btn"
                        disabled={!item.laporanKemajuan}
                        onClick={() => handleDownload(item.laporanKemajuan)}
                      >
                        <FileText size={13} />
                        <span>{item.laporanKemajuan ? 'Unduh' : 'Belum'}</span>
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="hr-dl-btn"
                        disabled={!item.laporanAkhir}
                        onClick={() => handleDownload(item.laporanAkhir)}
                      >
                        <FileText size={13} />
                        <span>{item.laporanAkhir ? 'Unduh' : 'Belum'}</span>
                      </button>
                    </td>
                    <td className={item.luaranWajib === 'Ada' ? 'cell-medium' : 'cell-italic-muted'}>
                      {item.luaranWajib}
                    </td>
                    <td>
                      <span className={getStatusPillClass(item.statusPenelitian)}>
                        {item.statusPenelitian}
                      </span>
                    </td>
                    <td>
                      <Button variant="secondary" size="sm" onClick={() => openDetail(item)}>
                        Detail
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <div className="table-footer-info">
            Menampilkan{' '}
            <strong>
              {rangeStart} - {rangeEnd}
            </strong>{' '}
            dari <strong>{totalItems}</strong> penelitian terdaftar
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
    </div>
  );
}
