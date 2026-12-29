import React from 'react';
import { AlertCircle, Lock, Plus, Send, X } from 'lucide-react';
import { AlertBanner, Button, NewBadge, StatusPill } from './ui/Primitives';

const PALETTES = [
  {
    name: 'Primary',
    items: [
      ['primary-50', '#e8edfb'],
      ['primary-100', '#b9c8f3'],
      ['primary-300', '#6888e5'],
      ['primary-500', '#1d4ed8'],
      ['primary-800', '#102b77'],
    ],
  },
  {
    name: 'Blue (Neutral Dark)',
    items: [
      ['blue-50', '#e9eaeb'],
      ['blue-200', '#989da5'],
      ['blue-400', '#4b5462'],
      ['blue-600', '#1b2536'],
      ['blue-800', '#111720'],
    ],
  },
  {
    name: 'Gray',
    items: [
      ['gray-50', '#f7f8f8'],
      ['gray-200', '#d9dde1'],
      ['gray-500', '#adb5bd'],
      ['gray-700', '#7b8186'],
      ['gray-900', '#494c4f'],
    ],
  },
  {
    name: 'Semantic (Green / Red / Yellow)',
    items: [
      ['green-100', '#b6d8c3'],
      ['green-500', '#15803d'],
      ['red-50', '#fee6ec'],
      ['red-500', '#f0003c'],
      ['yellow-500', '#f59e0b'],
    ],
  },
];

export function StyleGuideModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel is-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Style Guide &amp; Reusable Components</h2>
            <p className="modal-subtitle">
              Design System LPPM Portal UTBJ Bandung (Inter Typography + Color Tokens)
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Tutup style guide"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="sg-section">
            <div className="sg-section-title">Color Palette Tokens</div>
            {PALETTES.map((group) => (
              <div key={group.name}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--gray-700)',
                    marginBottom: 6,
                  }}
                >
                  {group.name}
                </div>
                <div className="sg-palette-row">
                  {group.items.map(([token, hex]) => (
                    <div key={token} className="sg-swatch">
                      <div className="sg-swatch-color" style={{ backgroundColor: hex }} />
                      <div className="sg-swatch-meta">
                        <div className="sg-swatch-name">{token}</div>
                        <div className="sg-swatch-hex">{hex}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="sg-section">
            <div className="sg-section-title">Typography Scale — Inter</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="type-h3">H3 — 24px Semibold (Judul Card / Section)</div>
              <div className="type-h4">H4 — 20px Semibold (Subjudul)</div>
              <div className="type-body">Body — 16px Regular (Teks utama)</div>
              <div className="type-body-sm" style={{ color: 'var(--gray-700)' }}>
                Body Small — 14px Regular (Deskripsi tambahan)
              </div>
              <div className="type-caption" style={{ color: 'var(--gray-700)' }}>
                Caption — 12px Regular (Keterangan kecil)
              </div>
              <div className="type-overline" style={{ color: 'var(--blue-500)' }}>
                Overline — 11px Semibold (Label Kategori)
              </div>
            </div>
          </div>

          <div className="sg-section" style={{ marginBottom: 0 }}>
            <div className="sg-section-title">Reusable UI Components</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 16 }}>
              <Button variant="primary">
                <Plus size={16} />
                Buka Gelombang Baru
              </Button>
              <Button variant="primary">
                <Send size={15} />
                Buka Pengajuan
              </Button>
              <Button variant="secondary">Batal</Button>
              <StatusPill status="Dibuka" />
              <StatusPill status="Ditutup" />
              <NewBadge />
            </div>
            <AlertBanner variant="error" icon={AlertCircle}>
              Data tidak lengkap. Harap isi semua bidang wajib.
            </AlertBanner>
            <AlertBanner variant="warning" icon={Lock}>
              <strong>Penguncian Instrumen:</strong> Daftar penilaian yang dipilih akan dikunci
              permanen (Read-Only) oleh sistem begitu gelombang dibuka.
            </AlertBanner>
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'flex-end' }}>
          <Button variant="primary" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </div>
      </div>
    </div>
  );
}
