import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  FlaskConical,
  Search,
  SlidersHorizontal,
  UserCheck,
  X,
} from 'lucide-react';
import {
  INITIAL_DAFTAR_PENELITIAN,
  RESEARCH_REVIEWER_OPTIONS,
} from '../data/daftarPenelitianData';
import { Button } from '../components/ui/Primitives';
import { CustomSelect } from '../components/ui/FormFields';
import '../styles/daftarPenelitian.css';

const STORAGE_PENELITIAN = 'lppm_portal_daftar_penelitian_v1';
const PAGE_SIZE = 4;

function loadPenelitian() {
  try {
    const raw = localStorage.getItem(STORAGE_PENELITIAN);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_DAFTAR_PENELITIAN;
}

export function DaftarPenelitianPage({ onNotify }) {
  const [items, setItems] = useState(loadPenelitian);
  const [search, setSearch] = useState('');
  const [schemeFilter, setSchemeFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [yearFilter, setYearFilter] = useState('Semua');
  const [sortBy, setSortBy] = useState('terlama');
  const [page, setPage] = useState(1);

  const [advOpen, setAdvOpen] = useState(false);
  const [draftYear, setDraftYear] = useState('Semua');
  const [draftSort, setDraftSort] = useState('terlama');
  const advRef = useRef(null);

  const [highlightedId, setHighlightedId] = useState('dp-1');
  const [assignItem, setAssignItem] = useState(null);
  const [selectedReviewerId, setSelectedReviewerId] = useState(null);
  const [detailItem, setDetailItem] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PENELITIAN, JSON.stringify(items));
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

  // Hitung beban review aktif secara dinamis dari penugasan baru
  const reviewersWithLoad = useMemo(() => {
    const initialCounts = INITIAL_DAFTAR_PENELITIAN.reduce((acc, row) => {
      if (row.reviewerId) acc[row.reviewerId] = (acc[row.reviewerId] || 0) + 1;
      return acc;
    }, {});
    const currentCounts = items.reduce((acc, row) => {
      if (row.reviewerId) acc[row.reviewerId] = (acc[row.reviewerId] || 0) + 1;
      return acc;
    }, {});

    return RESEARCH_REVIEWER_OPTIONS.map((rev) => {
      const delta = (currentCounts[rev.id] || 0) - (initialCounts[rev.id] || 0);
      return {
        ...rev,
        load: Math.max(0, rev.initialLoad + delta),
      };
    });
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((item) => {
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.dosen.toLowerCase().includes(q) ||
        item.reviewerName.toLowerCase().includes(q);
      const matchScheme = schemeFilter === 'Semua' || item.skema === schemeFilter;
      const matchStatus = statusFilter === 'Semua' || item.statusPenugasan === statusFilter;
      const matchYear = yearFilter === 'Semua' || item.tahun === yearFilter;
      return matchSearch && matchScheme && matchStatus && matchYear;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'terbaru') return b.sortDate.localeCompare(a.sortDate);
      if (sortBy === 'judul') return a.title.localeCompare(b.title, 'id');
      return a.sortDate.localeCompare(b.sortDate);
    });
  }, [items, search, schemeFilter, statusFilter, yearFilter, sortBy]);

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);
  const rangeStart = totalItems === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + PAGE_SIZE, totalItems);
  const isDatabaseEmpty = items.length === 0;

  const selectedReviewer = reviewersWithLoad.find((r) => r.id === selectedReviewerId) || null;

  const openAssignModal = (item) => {
    setAssignItem(item);
    setSelectedReviewerId(null);
  };

  const handleSaveAssignment = () => {
    if (!assignItem || !selectedReviewer) return;

    setItems((prev) =>
      prev.map((row) =>
        row.id === assignItem.id
          ? {
              ...row,
              statusPenugasan: 'Ditugaskan',
              reviewerId: selectedReviewer.id,
              reviewerName: selectedReviewer.name,
            }
          : row
      )
    );
    setHighlightedId(assignItem.id);
    const assignedTitle = assignItem.title;
    setAssignItem(null);
    setSelectedReviewerId(null);

    if (typeof onNotify === 'function') {
      onNotify(
        'BERHASIL',
        `${assignedTitle} kini ditugaskan kepada ${selectedReviewer.name} untuk penilaian laporan kemajuan dan laporan akhir.`
      );
    }
  };

  const handleDownloadReport = (fileName) => {
    if (typeof onNotify === 'function') {
      onNotify('Mengunduh Laporan', `File ${fileName} sedang diunduh.`);
    }
  };

  const resetAllFilters = () => {
    setSearch('');
    setSchemeFilter('Semua');
    setStatusFilter('Semua');
    setYearFilter('Semua');
    setSortBy('terlama');
    setDraftYear('Semua');
    setDraftSort('terlama');
    setPage(1);
    setAdvOpen(false);
  };

  const detailReviewer = detailItem
    ? reviewersWithLoad.find((r) => r.id === detailItem.reviewerId) || {
        name: detailItem.reviewerName,
        prodi: '-',
        load: 0,
      }
    : null;

  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <span className="breadcrumb-current">Daftar Penelitian</span>
      </nav>

      <div className="page-header-row" style={{ marginBottom: 18 }}>
        <div>
          <h1 className="page-title">Daftar Penelitian</h1>
          <p className="page-subtitle">
            Pemantauan pelaksanaan kegiatan penelitian berjalan, progres pelaporan kemajuan dan
            akhir, serta penetapan penugasan reviewer.
          </p>
        </div>
      </div>

      <hr className="page-divider" style={{ marginTop: 0, marginBottom: 22 }} />

      <section className="table-card" aria-label="Daftar Penelitian">
        <div className="dp-toolbar">
          <div className="dp-search-wrap">
            <Search size={15} className="dp-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="dp-search-input"
              placeholder="Cari penelitian..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Cari penelitian"
            />
          </div>

          <div className="dp-filters-right">
            <div className="filter-group">
              <label htmlFor="dp-filter-skema" className="filter-label">
                SKEMA:
              </label>
              <CustomSelect
                id="dp-filter-skema"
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
              <label htmlFor="dp-filter-status" className="filter-label">
                STATUS:
              </label>
              <CustomSelect
                id="dp-filter-status"
                compact
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setPage(1);
                }}
                options={['Semua', 'Ditugaskan', 'Belum Ditugaskan']}
                ariaLabel="Filter Status Penugasan"
              />
            </div>

            <div className="dp-adv-wrap" ref={advRef}>
              <Button
                variant="secondary"
                className="dp-adv-btn"
                onClick={() => {
                  setDraftYear(yearFilter);
                  setDraftSort(sortBy);
                  setAdvOpen((prev) => !prev);
                }}
              >
                <SlidersHorizontal size={14} />
                <span>Filter Lanjutan</span>
              </Button>

              {advOpen && (
                <div className="dp-adv-popover">
                  <div className="dp-adv-title">Filter Lanjutan</div>

                  <div className="dp-adv-field">
                    <span className="dp-adv-label">Tahun Akademik</span>
                    <CustomSelect
                      id="dp-adv-year"
                      compact
                      value={draftYear}
                      onChange={setDraftYear}
                      options={['Semua', '2026/2027', '2025/2026']}
                      ariaLabel="Filter Tahun Akademik"
                    />
                  </div>

                  <div className="dp-adv-field">
                    <span className="dp-adv-label">Urutkan</span>
                    <CustomSelect
                      id="dp-adv-sort"
                      compact
                      value={
                        draftSort === 'terbaru'
                          ? 'Tanggal Masuk (Terbaru)'
                          : draftSort === 'judul'
                          ? 'Judul (A - Z)'
                          : 'Tanggal Masuk (Terlama)'
                      }
                      onChange={(label) => {
                        if (label.includes('Terbaru')) setDraftSort('terbaru');
                        else if (label.includes('Judul')) setDraftSort('judul');
                        else setDraftSort('terlama');
                      }}
                      options={[
                        'Tanggal Masuk (Terlama)',
                        'Tanggal Masuk (Terbaru)',
                        'Judul (A - Z)',
                      ]}
                      ariaLabel="Urutkan Penelitian"
                    />
                  </div>

                  <div className="dp-adv-actions">
                    <Button variant="secondary" size="sm" onClick={resetAllFilters}>
                      Reset
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setYearFilter(draftYear);
                        setSortBy(draftSort);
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
          <table className="data-table dp-table">
            <thead>
              <tr>
                <th style={{ width: '16%' }}>
                  JUDUL
                  <br />
                  PENELITIAN
                </th>
                <th>SKEMA</th>
                <th>
                  TANGGAL
                  <br />
                  MASUK
                </th>
                <th>
                  STATUS
                  <br />
                  PENUGASAN
                </th>
                <th>
                  NAMA
                  <br />
                  REVIEWER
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
                <th>LUARAN</th>
                <th>AKSI</th>
              </tr>
            </thead>
            {pageItems.length > 0 && (
              <tbody>
                {pageItems.map((item) => {
                  const isAssigned = item.statusPenugasan === 'Ditugaskan';
                  const isHighlighted = item.id === highlightedId;

                  return (
                    <tr
                      key={item.id}
                      className={isHighlighted ? 'is-dp-active' : ''}
                    >
                      <td>
                        <div className="dp-title">{item.title}</div>
                        <div className="dp-dosen">{item.dosen}</div>
                      </td>
                      <td className="cell-medium">{item.skema}</td>
                      <td className="cell-medium">{item.tanggalMasuk}</td>
                      <td>
                        <span
                          className={`dp-status-pill ${
                            isAssigned ? 'is-assigned' : 'is-unassigned'
                          }`}
                        >
                          {item.statusPenugasan}
                        </span>
                      </td>
                      <td className={item.reviewerName ? 'cell-medium' : 'dp-missing'}>
                        {item.reviewerName || 'Belum dipilih'}
                      </td>
                      <td>
                        {item.laporanKemajuan ? (
                          <button
                            type="button"
                            className="dp-dl-btn"
                            onClick={() => handleDownloadReport(item.laporanKemajuan)}
                          >
                            <FileText size={13} />
                            <span>Unduh</span>
                          </button>
                        ) : (
                          <span className="dp-missing">
                            Belum
                            <br />
                            tersedia
                          </span>
                        )}
                      </td>
                      <td>
                        {item.laporanAkhir ? (
                          <button
                            type="button"
                            className="dp-dl-btn"
                            onClick={() => handleDownloadReport(item.laporanAkhir)}
                          >
                            <FileText size={13} />
                            <span>Unduh</span>
                          </button>
                        ) : (
                          <span className="dp-missing">
                            Belum
                            <br />
                            tersedia
                          </span>
                        )}
                      </td>
                      <td className={item.luaran === 'Tersedia' ? 'cell-medium' : 'dp-missing'}>
                        {item.luaran}
                      </td>
                      <td>
                        <Button
                          variant={isAssigned ? 'secondary' : 'primary'}
                          size="sm"
                          className="dp-action-btn"
                          onClick={() =>
                            isAssigned ? setDetailItem(item) : openAssignModal(item)
                          }
                        >
                          {isAssigned ? 'Lihat Penugasan' : 'Assign Reviewer'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            )}
          </table>
        </div>

        {pageItems.length === 0 ? (
          <div className="dp-empty-wrap">
            <div className="dp-empty-box">
              <div className="dp-empty-icon" aria-hidden="true">
                <FlaskConical size={22} />
              </div>
              <h2 className="dp-empty-title">
                {isDatabaseEmpty ? 'Belum ada penelitian berjalan' : 'Data tidak ditemukan'}
              </h2>
              {!isDatabaseEmpty && (
                <>
                  <p className="dp-empty-desc">
                    Tidak ada penelitian yang cocok dengan pencarian atau filter yang dipilih.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    style={{ marginTop: 16 }}
                    onClick={resetAllFilters}
                  >
                    Reset Pencarian &amp; Filter
                  </Button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="table-footer">
            <div className="table-footer-info">
              Menampilkan{' '}
              <strong>
                {rangeStart} - {rangeEnd}
              </strong>{' '}
              dari <strong>{totalItems}</strong> penelitian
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
        )}
      </section>

      {/* Modal: Assign Reviewer */}
      {assignItem && (
        <div
          className="dp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dp-assign-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAssignItem(null);
          }}
        >
          <div className="dp-modal-card">
            <h2 className="dp-modal-title" id="dp-assign-title">
              Assign Reviewer
            </h2>
            <p className="dp-modal-subtitle">
              Pilih satu reviewer untuk pelaksanaan penelitian berikut.
            </p>

            <div className="dp-summary-box">
              <div className="dp-summary-title">{assignItem.title}</div>
              <div className="dp-summary-sub">Dosen : {assignItem.dosen}</div>
            </div>

            <div className="dp-helper-note">
              Beban review = jumlah penelitian yang belum selesai direview.
            </div>

            <div className="dp-reviewer-list" role="radiogroup" aria-label="Pilih Reviewer">
              {reviewersWithLoad.map((rev) => {
                const isSelected = selectedReviewerId === rev.id;
                return (
                  <button
                    key={rev.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`dp-reviewer-card ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => setSelectedReviewerId(rev.id)}
                  >
                    <div className="dp-reviewer-left">
                      <span className="dp-radio" aria-hidden="true" />
                      <div>
                        <div className="dp-reviewer-name">{rev.name}</div>
                        <div className="dp-reviewer-prodi">{rev.prodi}</div>
                      </div>
                    </div>
                    <div className="dp-reviewer-load-wrap">
                      <div className="dp-reviewer-load-count">{rev.load} penelitian</div>
                      <div className="dp-reviewer-load-label">belum selesai direview</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="dp-modal-footer-info">
              <div className="dp-modal-selected-label">
                {selectedReviewer
                  ? `Reviewer terpilih: ${selectedReviewer.name}`
                  : 'Pilih satu reviewer terlebih dahulu.'}
              </div>
              <div className="dp-modal-access-note">
                Penugasan memberi akses menilai laporan kemajuan dan laporan akhir.
              </div>
            </div>

            <div className="dp-modal-actions">
              <Button variant="secondary" size="sm" onClick={() => setAssignItem(null)}>
                Batal
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!selectedReviewer}
                onClick={handleSaveAssignment}
              >
                Simpan Penugasan
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Detail Penugasan Reviewer */}
      {detailItem && detailReviewer && (
        <div
          className="dp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dp-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailItem(null);
          }}
        >
          <div className="dp-modal-card">
            <div className="dp-detail-head">
              <div className="dp-detail-head-left">
                <span className="dp-detail-icon-box" aria-hidden="true">
                  <UserCheck size={18} />
                </span>
                <h2 className="dp-modal-title" id="dp-detail-title">
                  Detail Penugasan Reviewer
                </h2>
              </div>
              <button
                type="button"
                className="dp-detail-close"
                aria-label="Tutup dialog"
                onClick={() => setDetailItem(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="dp-summary-box is-accent">
              <div className="dp-summary-micro">JUDUL PENELITIAN</div>
              <div className="dp-summary-title">{detailItem.title}</div>
              <div className="dp-summary-sub">Dosen : {detailItem.dosen}</div>
            </div>

            <div className="dp-detail-status-row">
              <span className="dp-detail-label" style={{ marginBottom: 0 }}>
                Status penugasan
              </span>
              <span className="dp-status-pill is-assigned is-bordered">
                <span className="dp-status-dot" aria-hidden="true" />
                {detailItem.statusPenugasan}
              </span>
            </div>

            <div className="dp-detail-reviewer-card">
              <div className="dp-detail-reviewer-top">
                <div className="dp-detail-avatar" aria-hidden="true">
                  <UserCheck size={16} />
                </div>
                <div>
                  <div className="dp-reviewer-name">{detailReviewer.name}</div>
                  <div className="dp-reviewer-prodi">{detailReviewer.prodi}</div>
                </div>
              </div>
              <div className="dp-detail-load-chip">
                Beban terbaru: <strong>{detailReviewer.load} penelitian</strong> belum selesai
                direview
              </div>
            </div>

            <div className="dp-detail-status-row" style={{ marginBottom: 10 }}>
              <span className="dp-detail-label" style={{ marginBottom: 0 }}>
                Akses penilaian
              </span>
              <span className="dp-access-badge">Aktif</span>
            </div>
            <ul className="dp-access-list">
              <li>
                <CheckCircle2 size={15} className="dp-access-check" aria-hidden="true" />
                <span>Laporan kemajuan</span>
              </li>
              <li>
                <CheckCircle2 size={15} className="dp-access-check" aria-hidden="true" />
                <span>Laporan akhir</span>
              </li>
            </ul>

            <div className="dp-modal-actions">
              <Button variant="primary" size="sm" onClick={() => setDetailItem(null)}>
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
