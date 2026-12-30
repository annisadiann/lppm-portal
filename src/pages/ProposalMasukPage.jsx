import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  HelpCircle,
  Search,
  SlidersHorizontal,
  UserCheck,
  X,
} from 'lucide-react';
import { INITIAL_PROPOSAL_MASUK, REVIEWER_OPTIONS } from '../data/proposalMasukData';
import { Button } from '../components/ui/Primitives';
import { CustomSelect } from '../components/ui/FormFields';
import '../styles/proposalMasuk.css';

const STORAGE_PROPOSAL_MASUK = 'lppm_portal_proposal_masuk_v1';
const PAGE_SIZE = 4;

function loadProposals() {
  try {
    const raw = localStorage.getItem(STORAGE_PROPOSAL_MASUK);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_PROPOSAL_MASUK;
}

export function ProposalMasukPage({ onNotify }) {
  const [proposals, setProposals] = useState(loadProposals);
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

  const [highlightedId, setHighlightedId] = useState('pm-1');
  const [pickerProposal, setPickerProposal] = useState(null);
  const [selectedReviewer, setSelectedReviewer] = useState(REVIEWER_OPTIONS[0].name);
  const [confirmState, setConfirmState] = useState(null); // { proposal, reviewerName }

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROPOSAL_MASUK, JSON.stringify(proposals));
    } catch {
      // ignore storage errors
    }
  }, [proposals]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (advRef.current && !advRef.current.contains(e.target)) {
        setAdvOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = proposals.filter((item) => {
      const matchSearch =
        !q ||
        item.fullTitle.toLowerCase().includes(q) ||
        item.dosenPengusul.toLowerCase().includes(q) ||
        item.reviewerName.toLowerCase().includes(q);
      const matchScheme = schemeFilter === 'Semua' || item.skema === schemeFilter;
      const matchStatus = statusFilter === 'Semua' || item.statusPenugasan === statusFilter;
      const matchYear = yearFilter === 'Semua' || item.tahun === yearFilter;
      return matchSearch && matchScheme && matchStatus && matchYear;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'terbaru') return b.tanggalMasuk.localeCompare(a.tanggalMasuk);
      if (sortBy === 'judul') return a.fullTitle.localeCompare(b.fullTitle, 'id');
      return a.tanggalMasuk.localeCompare(b.tanggalMasuk);
    });
  }, [proposals, search, schemeFilter, statusFilter, yearFilter, sortBy]);

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);
  const rangeStart = totalItems === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + PAGE_SIZE, totalItems);
  const isDatabaseEmpty = proposals.length === 0;

  const openAssignPicker = (proposal) => {
    setPickerProposal(proposal);
    setSelectedReviewer(proposal.reviewerName || REVIEWER_OPTIONS[0].name);
  };

  const proceedToConfirm = () => {
    if (!pickerProposal || !selectedReviewer) return;
    setConfirmState({
      proposal: pickerProposal,
      reviewerName: selectedReviewer,
    });
    setPickerProposal(null);
  };

  const handleConfirmAssign = () => {
    if (!confirmState) return;
    const { proposal, reviewerName } = confirmState;

    setProposals((prev) =>
      prev.map((item) =>
        item.id === proposal.id
          ? {
              ...item,
              statusPenugasan: 'Ditugaskan',
              reviewerName,
            }
          : item
      )
    );
    setHighlightedId(proposal.id);
    setConfirmState(null);

    if (typeof onNotify === 'function') {
      onNotify(
        'REVIEWER BERHASIL DITUGASKAN',
        `Proposal “${proposal.fullTitle}” kini ditugaskan kepada ${reviewerName}.`
      );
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

  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <span className="breadcrumb-current">Proposal Masuk</span>
      </nav>

      <div className="page-header-row" style={{ marginBottom: 18 }}>
        <div>
          <h1 className="page-title">Proposal Masuk</h1>
          <p className="page-subtitle">
            Daftar usulan penelitian dan pengabdian masyarakat siap penugasan reviewer.
          </p>
        </div>
      </div>

      <hr className="page-divider" style={{ marginTop: 0, marginBottom: 22 }} />

      <section className="table-card" aria-label="Daftar Proposal Masuk">
        <div className="pm-toolbar">
          <div className="pm-search-wrap">
            <Search size={15} className="pm-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="pm-search-input"
              placeholder="Cari judul proposal..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Cari judul proposal"
            />
          </div>

          <div className="pm-filters-right">
            <div className="filter-group">
              <label htmlFor="pm-filter-skema" className="filter-label">
                SKEMA:
              </label>
              <CustomSelect
                id="pm-filter-skema"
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
              <label htmlFor="pm-filter-status" className="filter-label">
                STATUS:
              </label>
              <CustomSelect
                id="pm-filter-status"
                compact
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setPage(1);
                }}
                options={['Semua', 'Belum ditugaskan', 'Ditugaskan']}
                ariaLabel="Filter Status Penugasan"
              />
            </div>

            <div className="pm-adv-wrap" ref={advRef}>
              <Button
                variant="secondary"
                className="pm-adv-btn"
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
                <div className="pm-adv-popover">
                  <div className="pm-adv-title">Filter Lanjutan</div>

                  <div className="pm-adv-field">
                    <span className="pm-adv-label">Tahun Akademik</span>
                    <CustomSelect
                      id="pm-adv-year"
                      compact
                      value={draftYear}
                      onChange={setDraftYear}
                      options={['Semua', '2026/2027', '2025/2026']}
                      ariaLabel="Filter Tahun Akademik"
                    />
                  </div>

                  <div className="pm-adv-field">
                    <span className="pm-adv-label">Urutkan</span>
                    <CustomSelect
                      id="pm-adv-sort"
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
                      ariaLabel="Urutkan Proposal"
                    />
                  </div>

                  <div className="pm-adv-actions">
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
          <table className="data-table pm-table">
            <thead>
              <tr>
                <th style={{ width: '32%' }}>JUDUL PROPOSAL</th>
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
                      className={isHighlighted ? 'is-pm-active' : ''}
                    >
                      <td>
                        <div className="pm-title-top">{item.titleTop}</div>
                        <div className="pm-title-sub">{item.titleSub}</div>
                      </td>
                      <td className="cell-medium">{item.skema}</td>
                      <td className="cell-medium">{item.tanggalMasuk}</td>
                      <td>
                        <span
                          className={`pm-status-pill ${
                            isAssigned ? 'is-assigned' : 'is-unassigned'
                          }`}
                        >
                          {item.statusPenugasan}
                        </span>
                      </td>
                      <td>
                        {item.reviewerName ? (
                          <span className="pm-reviewer-name">{item.reviewerName}</span>
                        ) : (
                          <span className="pm-reviewer-empty">Belum dipilih</span>
                        )}
                      </td>
                      <td>
                        <Button
                          variant={isAssigned ? 'secondary' : 'primary'}
                          size="sm"
                          className="pm-btn-assign"
                          onClick={() => openAssignPicker(item)}
                        >
                          {isAssigned ? 'Ubah Reviewer' : 'Assign Reviewer'}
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
          <div className="pm-empty-wrap">
            <div className="pm-empty-box">
              <div className="pm-empty-icon" aria-hidden="true">
                <FileText size={22} />
              </div>
              <h2 className="pm-empty-title">
                {isDatabaseEmpty ? 'Belum ada proposal masuk' : 'Data tidak ditemukan'}
              </h2>
              <p className="pm-empty-desc">
                {isDatabaseEmpty
                  ? 'Usulan proposal penelitian yang masuk pada gelombang aktif akan tampil di sini.'
                  : 'Tidak ada proposal yang sesuai dengan pencarian atau filter yang dipilih.'}
              </p>
              {!isDatabaseEmpty && (
                <Button
                  variant="secondary"
                  size="sm"
                  style={{ marginTop: 16 }}
                  onClick={resetAllFilters}
                >
                  Reset Pencarian &amp; Filter
                </Button>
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
              dari <strong>{totalItems}</strong> proposal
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

      {/* Modal 1: ASSIGN REVIEWER (Tabel + Warna) */}
      {pickerProposal && (
        <div
          className="pm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pm-picker-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPickerProposal(null);
          }}
        >
          <div className="pm-modal-card is-picker">
            <div className="pm-modal-header">
              <div>
                <div className="pm-modal-title-wrap">
                  <UserCheck size={19} color="var(--primary-800)" />
                  <h2 className="pm-modal-title" id="pm-picker-title">
                    ASSIGN REVIEWER
                  </h2>
                </div>
                <p className="pm-picker-sub">
                  Pilih dan tugaskan reviewer untuk proposal{' '}
                  <strong>{pickerProposal.fullTitle}</strong>
                </p>
              </div>
              <button
                type="button"
                className="pm-modal-close"
                aria-label="Tutup dialog"
                onClick={() => setPickerProposal(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="pm-rev-table-wrap">
              <table className="pm-rev-table" role="radiogroup" aria-label="Daftar Reviewer">
                <thead>
                  <tr>
                    <th>NAMA REVIEWER</th>
                    <th>HARUS DIREVIEW</th>
                    <th>SUDAH DIREVIEW</th>
                    <th>PILIH</th>
                  </tr>
                </thead>
                <tbody>
                  {REVIEWER_OPTIONS.map((rev) => {
                    const selected = selectedReviewer === rev.name;
                    return (
                      <tr
                        key={rev.id}
                        className={selected ? 'is-selected' : ''}
                        onClick={() => setSelectedReviewer(rev.name)}
                      >
                        <td>
                          <div className="pm-reviewer-option-name">{rev.name}</div>
                          <div className="pm-reviewer-option-field">{rev.bidang}</div>
                        </td>
                        <td>
                          <span className="pm-count-pill is-pending">{rev.harusDireview}</span>
                        </td>
                        <td>
                          <span className="pm-count-pill is-done">{rev.sudahDireview}</span>
                        </td>
                        <td>
                          <button
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            aria-label={`Pilih ${rev.name}`}
                            className={`pm-rev-radio ${selected ? 'is-selected' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedReviewer(rev.name);
                            }}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pm-picker-actions">
              <Button variant="secondary" size="sm" onClick={() => setPickerProposal(null)}>
                Batal
              </Button>
              <Button variant="primary" size="sm" onClick={proceedToConfirm}>
                Simpan
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Konfirmasi Penugasan Reviewer (sesuai Figma AD02) */}
      {confirmState && (
        <div
          className="pm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pm-confirm-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmState(null);
          }}
        >
          <div className="pm-modal-card is-confirm">
            <div className="pm-modal-header">
              <div className="pm-modal-title-wrap">
                <HelpCircle size={20} color="var(--blue-800)" />
                <h2 className="pm-modal-title" id="pm-confirm-title">
                  Konfirmasi
                </h2>
              </div>
              <button
                type="button"
                className="pm-modal-close"
                aria-label="Tutup dialog"
                onClick={() => setConfirmState(null)}
              >
                <X size={16} />
              </button>
            </div>

            <p className="pm-confirm-text">
              Tugaskan <strong>{confirmState.reviewerName}</strong> untuk review proposal{' '}
              <strong>{confirmState.proposal.fullTitle}</strong>?
            </p>

            <div className="pm-modal-actions">
              <Button variant="secondary" onClick={() => setConfirmState(null)}>
                Batal
              </Button>
              <Button variant="primary" onClick={handleConfirmAssign}>
                Ya
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
