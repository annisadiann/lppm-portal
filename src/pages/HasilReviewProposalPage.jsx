import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  ClipboardCheck,
  Gavel,
  Landmark,
  Search,
  SlidersHorizontal,
  Wallet,
} from 'lucide-react';
import {
  INITIAL_HASIL_REVIEW_PROPOSAL,
  SKEMA_PAGU_INITIAL,
} from '../data/hasilReviewProposalData';
import { formatRupiah } from '../data/initialData';
import { Button } from '../components/ui/Primitives';
import { CustomSelect } from '../components/ui/FormFields';
import '../styles/hasilReview.css';
import '../styles/hasilReviewProposal.css';

const STORAGE_HRP = 'lppm_portal_hasil_review_proposal_v1';
const STORAGE_PAGU = 'lppm_portal_skema_pagu_v1';
const PAGE_SIZE = 4;

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function getKeputusanPillClass(status) {
  if (status === 'Diterima') return 'hrp-status-pill is-accepted';
  if (status === 'Ditolak') return 'hrp-status-pill is-rejected';
  return 'hrp-status-pill is-waiting';
}

export function HasilReviewProposalPage({ onNotify }) {
  const [proposals, setProposals] = useState(() =>
    loadJson(STORAGE_HRP, INITIAL_HASIL_REVIEW_PROPOSAL)
  );
  const [paguBySkema, setPaguBySkema] = useState(() =>
    loadJson(STORAGE_PAGU, SKEMA_PAGU_INITIAL)
  );

  const [activeId, setActiveId] = useState(null);
  const [highlightedId, setHighlightedId] = useState('hrp-1');
  const [savedSummary, setSavedSummary] = useState(null);

  const [search, setSearch] = useState('');
  const [schemeFilter, setSchemeFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [yearFilter, setYearFilter] = useState('Semua');
  const [page, setPage] = useState(1);

  const [advOpen, setAdvOpen] = useState(false);
  const [draftYear, setDraftYear] = useState('Semua');
  const advRef = useRef(null);

  const [adminNote, setAdminNote] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [modalDecision, setModalDecision] = useState(''); // '' | 'Diterima' | 'Ditolak'
  const [modalNote, setModalNote] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HRP, JSON.stringify(proposals));
    } catch {
      // ignore
    }
  }, [proposals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PAGU, JSON.stringify(paguBySkema));
    } catch {
      // ignore
    }
  }, [paguBySkema]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (advRef.current && !advRef.current.contains(e.target)) {
        setAdvOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const activeItem = proposals.find((p) => p.id === activeId) || null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return proposals.filter((item) => {
      const matchSearch =
        !q ||
        item.fullTitle.toLowerCase().includes(q) ||
        item.dosen.toLowerCase().includes(q);
      const matchScheme = schemeFilter === 'Semua' || item.skema === schemeFilter;
      const matchStatus = statusFilter === 'Semua' || item.keputusan === statusFilter;
      const matchYear = yearFilter === 'Semua' || item.tahun === yearFilter;
      return matchSearch && matchScheme && matchStatus && matchYear;
    });
  }, [proposals, search, schemeFilter, statusFilter, yearFilter]);

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);
  const rangeStart = totalItems === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + PAGE_SIZE, totalItems);

  const openDetail = (item) => {
    setActiveId(item.id);
    setSavedSummary(null);
    setAdminNote(item.catatanAdmin || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDecisionDialog = (item, sisaPagu) => {
    const canAccept = sisaPagu >= item.danaUsulan;
    if (!canAccept) {
      setModalDecision('Ditolak');
      setModalNote(adminNote.trim() || 'Sisa pagu tidak mencukupi.');
    } else {
      setModalDecision(
        item.keputusan === 'Diterima' || item.keputusan === 'Ditolak' ? item.keputusan : ''
      );
      setModalNote(adminNote);
    }
    setDialogOpen(true);
  };

  const handleSaveDecision = () => {
    if (!activeItem || !modalDecision) return;

    const skemaKey = activeItem.skema;
    const currentSkema = paguBySkema[skemaKey] || { pagu: 100000000, disetujui: 0 };
    const prevSisa = Math.max(0, currentSkema.pagu - currentSkema.disetujui);

    let nextDisetujui = currentSkema.disetujui;
    const wasAccepted = activeItem.keputusan === 'Diterima';

    if (modalDecision === 'Diterima' && !wasAccepted) {
      nextDisetujui += activeItem.danaUsulan;
    } else if (modalDecision === 'Ditolak' && wasAccepted) {
      nextDisetujui = Math.max(0, nextDisetujui - activeItem.danaUsulan);
    }

    const nextSisa = Math.max(0, currentSkema.pagu - nextDisetujui);
    const finalNote =
      modalNote.trim() ||
      (modalDecision === 'Diterima'
        ? 'Disetujui sesuai usulan anggaran.'
        : 'Proposal tidak ditetapkan sebagai penerima pendanaan pada periode ini.');

    setPaguBySkema((prev) => ({
      ...prev,
      [skemaKey]: {
        ...currentSkema,
        disetujui: nextDisetujui,
      },
    }));

    setProposals((prev) =>
      prev.map((row) =>
        row.id === activeItem.id
          ? {
              ...row,
              keputusan: modalDecision,
              danaDisetujui: modalDecision === 'Diterima' ? row.danaUsulan : 0,
              catatanAdmin: finalNote,
            }
          : row
      )
    );

    setAdminNote(finalNote);
    setHighlightedId(activeItem.id);
    setDialogOpen(false);
    setSavedSummary({
      decision: modalDecision,
      prevSisa,
      nextSisa,
      nextDisetujui,
      paguSkema: currentSkema.pagu,
      danaProposal: activeItem.danaUsulan,
      note: finalNote,
    });

    if (typeof onNotify === 'function') {
      onNotify(
        'BERHASIL',
        modalDecision === 'Diterima'
          ? 'Status pendanaan telah diperbarui untuk pengusul. Dana proposal dikurangkan dari sisa pagu.'
          : 'Status pendanaan telah diperbarui untuk pengusul. Tidak ada pengurangan pagu.'
      );
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // =========================================================================
  // POST-SAVE SUMMARY VIEW (Keputusan Pendanaan Proposal)
  // =========================================================================
  if (activeItem && savedSummary) {
    const isAccepted = savedSummary.decision === 'Diterima';
    return (
      <div className="page-container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <button
            type="button"
            className="breadcrumb-link"
            onClick={() => {
              setSavedSummary(null);
              setActiveId(null);
            }}
          >
            Review &amp; Penilaian
          </button>
          <span className="breadcrumb-sep">&rsaquo;</span>
          <span className="breadcrumb-current">Keputusan Pendanaan</span>
        </nav>

        <div className="hr-detail-head">
          <button
            type="button"
            className="hr-back-btn"
            aria-label="Kembali ke Hasil Review Proposal"
            onClick={() => {
              setSavedSummary(null);
              setActiveId(null);
            }}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="page-title">Keputusan Pendanaan Proposal</h1>
            <p className="page-subtitle">Hasil penetapan keputusan untuk {activeItem.code}</p>
          </div>
        </div>

        <div className="hrp-kpi-grid">
          <div className="hrp-kpi-card is-usulan">
            <div className="hrp-kpi-top">
              <span className="hrp-kpi-label">DANA PROPOSAL</span>
              <span className="hrp-kpi-icon" aria-hidden="true">
                <Banknote size={15} />
              </span>
            </div>
            <div className="hrp-kpi-val">{formatRupiah(savedSummary.danaProposal)}</div>
          </div>
          <div className="hrp-kpi-card is-pagu">
            <div className="hrp-kpi-top">
              <span className="hrp-kpi-label">PAGU SKEMA</span>
              <span className="hrp-kpi-icon" aria-hidden="true">
                <Landmark size={15} />
              </span>
            </div>
            <div className="hrp-kpi-val">{formatRupiah(savedSummary.paguSkema)}</div>
          </div>
          <div className="hrp-kpi-card is-approved">
            <div className="hrp-kpi-top">
              <span className="hrp-kpi-label">TOTAL DISETUJUI (SKEMA)</span>
              <span className="hrp-kpi-icon" aria-hidden="true">
                <CheckCircle2 size={15} />
              </span>
            </div>
            <div className="hrp-kpi-val">{formatRupiah(savedSummary.nextDisetujui)}</div>
          </div>
          <div className="hrp-kpi-card is-sisa">
            <div className="hrp-kpi-top">
              <span className="hrp-kpi-label">SISA PAGU SKEMA</span>
              <span className="hrp-kpi-icon" aria-hidden="true">
                <Wallet size={15} />
              </span>
            </div>
            <div className="hrp-kpi-val is-primary">{formatRupiah(savedSummary.nextSisa)}</div>
          </div>
        </div>

        <div className="hrp-result-grid">
          <section className="hr-card" style={{ marginBottom: 0 }}>
            <h2 className="hr-card-title" style={{ marginBottom: 4 }}>
              {activeItem.fullTitle}
            </h2>
            <div className="hr-card-sub">
              {activeItem.code} &bull; Riset {activeItem.skema} &bull; {activeItem.dosen}
            </div>

            <div className={`hrp-result-status ${isAccepted ? 'is-accepted' : 'is-rejected'}`}>
              STATUS KEPUTUSAN: {savedSummary.decision.toUpperCase()}
            </div>

            <div className="hrp-result-amount">
              Dana proposal yang disetujui:{' '}
              {isAccepted ? formatRupiah(savedSummary.danaProposal) : 'Rp0'}
            </div>

            <div className="hrp-result-pagu-change">
              {isAccepted ? (
                <>
                  Perubahan sisa pagu:
                  <br />
                  {formatRupiah(savedSummary.prevSisa)} &minus; {formatRupiah(savedSummary.danaProposal)}{' '}
                  = <strong>{formatRupiah(savedSummary.nextSisa)}</strong>
                </>
              ) : (
                <>
                  Sisa pagu tetap <strong>{formatRupiah(savedSummary.nextSisa)}</strong>.
                  <br />
                  Keputusan Ditolak tidak mengurangi pagu skema.
                </>
              )}
            </div>

            <div style={{ fontSize: 11.5, color: 'var(--gray-600)' }}>
              Dasar perhitungan adalah dana proposal, bukan nominal rekomendasi.
            </div>
          </section>

          <section className="hr-card" style={{ marginBottom: 0 }}>
            <div className="hr-section-micro">HASIL REVIEW</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--blue-800)' }}>
              {activeItem.skor} / 100
            </div>
            <div style={{ fontSize: 12, color: 'var(--gray-600)', marginBottom: 14 }}>
              2 reviewer &bull; Selesai penilaian
            </div>
            <div className="hr-section-micro">CATATAN KEPUTUSAN</div>
            <div style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--blue-700)' }}>
              {savedSummary.note}
            </div>
          </section>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setSavedSummary(null);
            setActiveId(null);
          }}
        >
          Kembali ke Hasil Review
        </Button>
      </div>
    );
  }

  // =========================================================================
  // DETAIL VIEW: Keputusan Pendanaan Proposal
  // =========================================================================
  if (activeItem) {
    const skemaInfo = paguBySkema[activeItem.skema] || { pagu: 100000000, disetujui: 0 };
    const sisaPagu = Math.max(0, skemaInfo.pagu - skemaInfo.disetujui);
    const canAccept = sisaPagu >= activeItem.danaUsulan;
    const sisaJikaDiterima = Math.max(0, sisaPagu - activeItem.danaUsulan);
    const kekurangan = Math.max(0, activeItem.danaUsulan - sisaPagu);

    return (
      <div className="page-container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <button
            type="button"
            className="breadcrumb-link"
            onClick={() => setActiveId(null)}
          >
            Review &amp; Penilaian
          </button>
          <span className="breadcrumb-sep">&rsaquo;</span>
          <span className="breadcrumb-current">Keputusan Pendanaan</span>
        </nav>

        <div className="hr-detail-head">
          <button
            type="button"
            className="hr-back-btn"
            aria-label="Kembali ke Hasil Review Proposal"
            onClick={() => setActiveId(null)}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="page-title">Keputusan Pendanaan Proposal</h1>
            <p className="page-subtitle">{activeItem.fullTitle}</p>
          </div>
        </div>

        <hr className="page-divider" style={{ marginTop: 0, marginBottom: 20 }} />

        <div className="hrp-kpi-grid">
          <div className="hrp-kpi-card is-usulan">
            <div className="hrp-kpi-top">
              <span className="hrp-kpi-label">TOTAL USULAN DANA</span>
              <span className="hrp-kpi-icon" aria-hidden="true">
                <Banknote size={15} />
              </span>
            </div>
            <div className="hrp-kpi-val">{formatRupiah(activeItem.danaUsulan)}</div>
          </div>

          <div className="hrp-kpi-card is-pagu">
            <div className="hrp-kpi-top">
              <span className="hrp-kpi-label">PAGU SKEMA</span>
              <span className="hrp-kpi-icon" aria-hidden="true">
                <Landmark size={15} />
              </span>
            </div>
            <div className="hrp-kpi-val">{formatRupiah(skemaInfo.pagu)}</div>
          </div>

          <div className="hrp-kpi-card is-approved">
            <div className="hrp-kpi-top">
              <span className="hrp-kpi-label">TOTAL DISETUJUI (SKEMA)</span>
              <span className="hrp-kpi-icon" aria-hidden="true">
                <CheckCircle2 size={15} />
              </span>
            </div>
            <div className="hrp-kpi-val">{formatRupiah(skemaInfo.disetujui)}</div>
          </div>

          <div className={`hrp-kpi-card ${canAccept ? 'is-sisa' : 'is-sisa-danger'}`}>
            <div className="hrp-kpi-top">
              <span className="hrp-kpi-label">SISA PAGU SKEMA</span>
              <span className="hrp-kpi-icon" aria-hidden="true">
                <Wallet size={15} />
              </span>
            </div>
            <div className={`hrp-kpi-val ${canAccept ? 'is-primary' : 'is-danger'}`}>
              {formatRupiah(sisaPagu)}
            </div>
          </div>
        </div>

        <div className="hrp-detail-grid">
          <section className="hr-card" style={{ marginBottom: 0 }}>
            <div className="hr-card-head">
              <div className="hr-card-title-wrap">
                <ClipboardCheck size={18} color="var(--primary-800)" />
                <h2 className="hr-card-title">Hasil Evaluasi &amp; Penilaian Reviewer</h2>
              </div>
            </div>

            <div className="hrp-score-header">
              <span className="hr-section-micro" style={{ marginBottom: 0 }}>
                SKOR PENILAIAN
              </span>
              <span style={{ fontSize: 12, color: 'var(--gray-600)' }}>Skala 1 &ndash; 100</span>
            </div>

            <div className="hrp-score-row">
              <div className="hrp-score-pill-lg">{activeItem.skor} / 100</div>
              <div className="hrp-score-bar" aria-label={`Skor ${activeItem.skor} dari 100`}>
                <div
                  className="hrp-score-bar-fill"
                  style={{ width: `${Math.min(100, activeItem.skor)}%` }}
                />
              </div>
            </div>

            <div className="hr-section-micro">RINCIAN POIN PENILAIAN REVIEWER</div>
            <div className="hrp-point-list">
              {activeItem.rincianPoin.map((pt) => (
                <div key={pt.label} className="hrp-point-item">
                  <div>
                    <div className="hrp-point-title">{pt.label}</div>
                    <div className="hrp-point-desc">{pt.desc}</div>
                  </div>
                  <div className="hrp-point-score">{pt.score}</div>
                </div>
              ))}
            </div>

            <div className="hr-section-micro">CATATAN REVIEWER</div>
            <div className="hr-reviewer-note-box">{activeItem.catatanReviewer}</div>
          </section>

          <aside className="hr-card" style={{ marginBottom: 0 }}>
            <div className="hr-card-head">
              <div className="hr-card-title-wrap">
                <Gavel size={18} color="var(--primary-800)" />
                <div>
                  <h2 className="hr-card-title">Penetapan Keputusan Pendanaan</h2>
                </div>
              </div>
            </div>

            <p style={{ fontSize: 12.5, color: 'var(--gray-700)', marginBottom: 14 }}>
              Pilih status persetujuan pendanaan dan simpan keputusan akhir.
            </p>

            <div className="hr-section-micro">KEPUTUSAN SAAT INI</div>
            <div className="hrp-readonly-box">{activeItem.keputusan}</div>
            <div className="hrp-helper-sm">
              Keputusan dipilih hanya melalui dialog Beri Keputusan.
            </div>

            <div className="hr-section-micro">DASAR PERHITUNGAN PAGU</div>
            <div className="hrp-pagu-box">
              Dasar potongan: dana proposal {formatRupiah(activeItem.danaUsulan)}.
              <br />
              {canAccept
                ? `Sisa jika diterima: ${formatRupiah(sisaJikaDiterima)}.`
                : `Sisa pagu skema tidak mencukupi (kurang ${formatRupiah(kekurangan)}).`}
            </div>

            <label
              className="hr-section-micro"
              htmlFor="hrp-admin-note"
              style={{ display: 'block' }}
            >
              CATATAN ADMIN LPPM / REKOMENDASI TAMBAHAN
            </label>
            <textarea
              id="hrp-admin-note"
              className="hr-note-textarea"
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Tuliskan catatan penetapan, instruksi revisi, atau disposisi ketua LPPM..."
            />
            <div className="hrp-helper-sm" style={{ marginTop: -8 }}>
              Diteruskan pada pengumuman resmi peneliti.
            </div>

            <Button
              variant="primary"
              style={{ width: '100%' }}
              onClick={() => openDecisionDialog(activeItem, sisaPagu)}
            >
              <CheckCircle2 size={16} />
              <span>Beri Keputusan</span>
            </Button>
          </aside>
        </div>

        {/* Modal: Keputusan Pendanaan */}
        {dialogOpen && (
          <div
            className="hr-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hrp-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDialogOpen(false);
            }}
          >
            <div className="hrp-modal-card">
              <h2 className="dp-modal-title" id="hrp-modal-title">
                Keputusan Pendanaan
              </h2>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--blue-800)', marginTop: 6 }}>
                {activeItem.fullTitle}
              </div>
              <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 2 }}>
                {activeItem.code}
              </div>

              <div className="hrp-modal-summary">
                <div className="hrp-modal-row">
                  <span>Dana proposal</span>
                  <strong>{formatRupiah(activeItem.danaUsulan)}</strong>
                </div>
                <div className="hrp-modal-row">
                  <span>Sisa pagu skema</span>
                  <strong>{formatRupiah(sisaPagu)}</strong>
                </div>
                <div className="hrp-modal-row">
                  <span>Sisa jika diterima</span>
                  <strong className={canAccept ? 'is-blue' : ''}>
                    {canAccept ? formatRupiah(sisaJikaDiterima) : '—'}
                  </strong>
                </div>
              </div>

              {!canAccept ? (
                <div className="hrp-alert-insufficient">
                  <strong>Sisa pagu tidak mencukupi.</strong>
                  Kekurangan dana: {formatRupiah(kekurangan)}.
                </div>
              ) : (
                <p style={{ fontSize: 12.5, color: 'var(--gray-700)', marginBottom: 14 }}>
                  Anggaran mencukupi. Terima atau tolak proposal sesuai keputusan Admin.
                </p>
              )}

              <div className="hr-section-micro">PILIH KEPUTUSAN</div>
              <div className="hrp-decision-grid" role="radiogroup" aria-label="Pilih Keputusan">
                <button
                  type="button"
                  role="radio"
                  aria-checked={modalDecision === 'Diterima'}
                  disabled={!canAccept}
                  className={`hrp-decision-opt ${
                    modalDecision === 'Diterima' ? 'is-selected' : ''
                  } ${!canAccept ? 'is-disabled' : ''}`}
                  onClick={() => canAccept && setModalDecision('Diterima')}
                >
                  <span className="hr-radio-dot" aria-hidden="true" />
                  <div>
                    <div className="hr-radio-title">Diterima</div>
                    <div className="hr-radio-desc">
                      {canAccept ? 'Sesuai usulan dana' : 'Pagu tidak cukup'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={modalDecision === 'Ditolak'}
                  className={`hrp-decision-opt ${
                    modalDecision === 'Ditolak' ? 'is-selected' : ''
                  }`}
                  onClick={() => setModalDecision('Ditolak')}
                >
                  <span className="hr-radio-dot" aria-hidden="true" />
                  <div>
                    <div className="hr-radio-title">Ditolak</div>
                    <div className="hr-radio-desc">Tidak didanai</div>
                  </div>
                </button>
              </div>

              <div className="hrp-helper-sm">
                {modalDecision
                  ? `Pilihan: ${modalDecision}.`
                  : 'Pilih keputusan terlebih dahulu.'}
              </div>

              <label
                className="hr-section-micro"
                htmlFor="hrp-modal-note"
                style={{ display: 'block' }}
              >
                CATATAN PERTIMBANGAN (OPSIONAL)
              </label>
              <textarea
                id="hrp-modal-note"
                className="hr-note-textarea"
                style={{ marginBottom: 6 }}
                value={modalNote}
                onChange={(e) => setModalNote(e.target.value)}
                placeholder="Tuliskan catatan pertimbangan..."
              />
              <div className="hrp-helper-sm">Batal tidak mengubah status atau pagu.</div>

              <div className="dp-modal-actions">
                <Button variant="secondary" size="sm" onClick={() => setDialogOpen(false)}>
                  Batal
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!modalDecision}
                  onClick={handleSaveDecision}
                >
                  Simpan Keputusan
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // LIST VIEW: Hasil Review Proposal
  // =========================================================================
  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <span className="breadcrumb-link" style={{ cursor: 'default' }}>
          Review &amp; Penilaian
        </span>
        <span className="breadcrumb-sep">&rsaquo;</span>
        <span className="breadcrumb-current">Hasil Review Proposal</span>
      </nav>

      <div className="page-header-row" style={{ marginBottom: 18 }}>
        <div>
          <h1 className="page-title">Hasil Review Proposal</h1>
          <p className="page-subtitle">
            Rekapitulasi skor penilaian dan rekomendasi pendanaan proposal riset.
          </p>
        </div>
      </div>

      <section className="table-card" aria-label="Hasil Review Proposal">
        <div className="hr-toolbar">
          <div className="hr-search-wrap">
            <Search size={15} className="hr-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="hr-search-input"
              placeholder="Cari judul proposal..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Cari judul proposal"
            />
          </div>

          <div className="hr-filters-right">
            <div className="filter-group">
              <label htmlFor="hrp-filter-skema" className="filter-label">
                SKEMA:
              </label>
              <CustomSelect
                id="hrp-filter-skema"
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
              <label htmlFor="hrp-filter-status" className="filter-label">
                STATUS:
              </label>
              <CustomSelect
                id="hrp-filter-status"
                compact
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setPage(1);
                }}
                options={['Semua', 'Menunggu', 'Diterima', 'Ditolak']}
                ariaLabel="Filter Status Keputusan"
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
                      id="hrp-adv-year"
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
                <th style={{ width: '32%' }}>JUDUL PROPOSAL</th>
                <th>SKEMA</th>
                <th>
                  TOTAL USULAN
                  <br />
                  DANA
                </th>
                <th>
                  SKOR
                  <br />
                  PENILAIAN
                </th>
                <th>
                  KEPUTUSAN
                  <br />
                  PENDANAAN
                </th>
                <th>AKSI</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-empty">
                    Tidak ada hasil review proposal yang cocok dengan filter yang dipilih.
                  </td>
                </tr>
              ) : (
                pageItems.map((item) => (
                  <tr
                    key={item.id}
                    className={item.id === highlightedId ? 'is-hr-active' : ''}
                  >
                    <td>
                      <div className="hrp-title-top">{item.titleTop}</div>
                      <div className="hrp-title-sub">{item.titleSub}</div>
                    </td>
                    <td className="cell-medium">{item.skema}</td>
                    <td className="cell-strong">{formatRupiah(item.danaUsulan)}</td>
                    <td>
                      <span
                        className={`hr-score-pill ${item.skor >= 75 ? 'is-high' : 'is-low'}`}
                      >
                        {item.skor} / 100
                      </span>
                    </td>
                    <td>
                      <span className={getKeputusanPillClass(item.keputusan)}>
                        {item.keputusan}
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
      </section>
    </div>
  );
}
