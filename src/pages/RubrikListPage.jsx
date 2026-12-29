import React, { useState } from 'react';
import { Lock, Pencil, Plus } from 'lucide-react';
import { AlertBanner, Button } from '../components/ui/Primitives';

const PAGE_SIZE = 6;

export function RubrikListPage({
  type = 'proposal', // 'proposal' | 'penelitian'
  rubrics,
  recentRubricId = null,
  onOpenCreate,
  onOpenEdit,
}) {
  const [page, setPage] = useState(1);
  const [lockedModalRubric, setLockedModalRubric] = useState(null);

  const isProposal = type === 'proposal';
  const pageTitle = isProposal ? 'Daftar Penilaian Proposal' : 'Daftar Penilaian Penelitian';
  const pageSubtitle = isProposal
    ? 'Kelola daftar poin penilaian yang digunakan reviewer untuk mengevaluasi proposal.'
    : 'Kelola daftar poin penilaian yang digunakan reviewer untuk mengevaluasi penelitian.';

  const totalItems = rubrics.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pageItems = rubrics.slice(startIdx, startIdx + PAGE_SIZE);
  const rangeStart = totalItems === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + PAGE_SIZE, totalItems);

  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <span className="breadcrumb-link" style={{ cursor: 'default' }}>
          Rubrik Penilaian
        </span>
        <span className="breadcrumb-sep">&gt;</span>
        <span className="breadcrumb-current">{pageTitle}</span>
      </nav>

      <div className="page-header-row">
        <div>
          <h1 className="page-title">{pageTitle}</h1>
          <p className="page-subtitle">{pageSubtitle}</p>
        </div>

        <Button variant="primary" onClick={onOpenCreate}>
          <Plus size={17} strokeWidth={2.2} />
          <span>Buat Daftar Baru</span>
        </Button>
      </div>

      <section className="table-card" aria-label={pageTitle}>
        <div className="table-responsive">
          <table className="data-table is-rounded-top">
            <thead>
              <tr>
                <th>NAMA DAFTAR PENILAIAN</th>
                <th className="align-left">JUMLAH PERTANYAAN</th>
                <th className="align-left">DIGUNAKAN DI</th>
                <th>STATUS</th>
                <th>AKSI</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((rubric) => {
                const isLocked = Boolean(rubric.digunakanDi);
                const questionCount =
                  rubric.questionCountOverride ?? rubric.questions?.length ?? 0;
                const isLockedHighlighted = lockedModalRubric?.id === rubric.id;

                return (
                  <tr
                    key={rubric.id}
                    className={
                      isLockedHighlighted
                        ? 'is-locked-highlight'
                        : rubric.id === recentRubricId && !isLocked
                        ? 'is-new-row'
                        : ''
                    }
                  >
                    <td>
                      <div className="wave-name">{rubric.nama}</div>
                    </td>
                    <td className="align-left cell-medium">{questionCount} Pertanyaan</td>
                    <td className="align-left">
                      {isLocked ? (
                        <span className="cell-medium">{rubric.digunakanDi}</span>
                      ) : (
                        <span className="cell-italic-muted">Belum digunakan</span>
                      )}
                    </td>
                    <td>
                      {isLocked ? (
                        <span className="status-pill is-locked">
                          <Lock size={12} />
                          <span>Terkunci</span>
                        </span>
                      ) : (
                        <span className="status-pill is-open">
                          <span className="status-pill-dot" />
                          <span>Dapat Diedit</span>
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`btn-edit-action ${isLocked ? 'is-locked' : ''}`}
                        onClick={() => {
                          if (isLocked) {
                            setLockedModalRubric(rubric);
                          } else {
                            onOpenEdit(rubric);
                          }
                        }}
                      >
                        <Pencil size={13} />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <div className="table-footer-info">
            Menampilkan{' '}
            <strong>
              {rangeStart} - {rangeEnd}
            </strong>{' '}
            dari <strong>{totalItems}</strong> daftar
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

      <AlertBanner variant="warning" icon={Lock}>
        Daftar penilaian yang sudah digunakan pada gelombang yang dibuka akan dikunci permanen
        (Read-Only) dan tidak dapat diubah.
      </AlertBanner>

      {/* Locked Rubric Modal (Html -> Body-2 & Body-3) */}
      {lockedModalRubric && (
        <div
          className="modal-backdrop"
          onClick={() => setLockedModalRubric(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="modal-panel is-locked-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="locked-modal-icon">
              <Lock size={24} />
            </div>
            <h2 className="locked-modal-title">Daftar Tidak Dapat Diedit</h2>
            <p className="locked-modal-desc">
              {lockedModalRubric.nama} sudah digunakan pada {lockedModalRubric.digunakanDi} yang
              telah dibuka, sehingga dikunci permanen (Read-Only) dan tidak dapat diubah.
            </p>
            <Button
              variant="primary"
              style={{ width: '100%', height: 46 }}
              onClick={() => setLockedModalRubric(null)}
            >
              Mengerti
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
