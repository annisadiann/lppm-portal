import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  ACADEMIC_YEARS,
  formatDateId,
  formatRupiah,
  getTotalPagu,
} from '../data/initialData';
import { Button, NewBadge, StatusPill } from '../components/ui/Primitives';
import { CustomSelect } from '../components/ui/FormFields';

const PAGE_SIZE = 5;

export function GelombangListPage({ waves, recentWaveId = null, onOpenCreate }) {
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [yearFilter, setYearFilter] = useState('2026/2027');
  const [page, setPage] = useState(1);

  const availableYears = useMemo(() => {
    return ACADEMIC_YEARS.slice(0, 2);
  }, []);

  const filteredWaves = useMemo(() => {
    return waves.filter((wave) => {
      const matchStatus = statusFilter === 'Semua' || wave.status === statusFilter;
      const matchYear = wave.tahunAkademik === yearFilter;
      return matchStatus && matchYear;
    });
  }, [waves, statusFilter, yearFilter]);

  const totalItems = filteredWaves.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filteredWaves.slice(startIdx, startIdx + PAGE_SIZE);

  const rangeStart = totalItems === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + PAGE_SIZE, totalItems);

  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <span className="breadcrumb-current">Gelombang Pengajuan</span>
      </nav>

      <div className="page-header-row">
        <div>
          <h1 className="page-title">Gelombang Pengajuan</h1>
          <p className="page-subtitle">
            Kelola periode pendaftaran dan skema riset yang dibuka untuk dosen peneliti.
          </p>
        </div>

        <Button variant="primary" onClick={onOpenCreate}>
          <Plus size={17} strokeWidth={2.2} />
          <span>Buka Gelombang Baru</span>
        </Button>
      </div>

      <section className="table-card" aria-label="Daftar Gelombang Pengajuan">
        <div className="table-toolbar">
          <div className="filter-group">
            <label htmlFor="filter-status" className="filter-label">
              STATUS:
            </label>
            <CustomSelect
              id="filter-status"
              compact
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              options={['Semua', 'Dibuka', 'Ditutup']}
              ariaLabel="Filter Status"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="filter-year" className="filter-label">
              TAHUN AKADEMIK:
            </label>
            <CustomSelect
              id="filter-year"
              compact
              value={yearFilter}
              onChange={(val) => {
                setYearFilter(val);
                setPage(1);
              }}
              options={availableYears}
              ariaLabel="Filter Tahun Akademik"
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table is-tall">
            <thead>
              <tr>
                <th>NAMA GELOMBANG</th>
                <th>TAHUN AKADEMIK</th>
                <th>TANGGAL MULAI - BATAS AKHIR</th>
                <th>TOTAL PAGU</th>
                <th>JUMLAH SKEMA</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-empty">
                    Tidak ada gelombang pengajuan untuk filter yang dipilih.
                  </td>
                </tr>
              ) : (
                pageItems.map((wave) => {
                  const totalPagu = getTotalPagu(wave.skema);
                  const isNew = wave.id === recentWaveId;
                  return (
                    <tr
                      key={wave.id}
                      className={isNew ? 'is-new-row' : ''}
                    >
                      <td>
                        <div
                          className={`wave-name ${
                            wave.status === 'Ditutup' ? 'is-closed-name' : ''
                          }`}
                        >
                          {wave.nama}
                        </div>
                        {isNew ? (
                          <div className="wave-badge-wrap">
                            <NewBadge label="BARU" />
                          </div>
                        ) : wave.subtitle ? (
                          <div className="wave-sub">{wave.subtitle}</div>
                        ) : null}
                      </td>
                      <td className={isNew ? 'cell-strong' : 'cell-medium'}>
                        {wave.tahunAkademik}
                      </td>
                      <td className={isNew ? 'cell-strong' : 'cell-medium'}>
                        {formatDateId(wave.tanggalMulai)} - {formatDateId(wave.batasAkhir)}
                      </td>
                      <td className={isNew ? 'cell-strong' : 'cell-medium'}>
                        {formatRupiah(totalPagu)}
                      </td>
                      <td className="cell-medium">{wave.skema.length} Skema</td>
                      <td>
                        <StatusPill status={wave.status} />
                      </td>
                    </tr>
                  );
                })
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
            dari <strong>{totalItems}</strong> gelombang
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
