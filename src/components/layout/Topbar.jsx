import React, { useEffect, useRef, useState } from 'react';
import { Palette, RotateCcw, Sparkles } from 'lucide-react';

export function Topbar({ onResetTesting, onResetPreview, onOpenStyleGuide }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-profile-wrapper" ref={dropdownRef}>
        <button
          type="button"
          className="topbar-profile-btn"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          title="Menu Admin & Utilitas Prototipe"
        >
          <div className="topbar-avatar">AD</div>
          <div>
            <div className="topbar-user-name">Admin LPPM</div>
            <div className="topbar-user-role">Administrator Riset</div>
          </div>
        </button>

        {menuOpen && (
          <div className="topbar-dropdown" role="menu">
            <div className="topbar-dropdown-header">
              <div className="topbar-dropdown-label">Utilitas Prototipe UCP 3</div>
            </div>
            <button
              type="button"
              className="topbar-dropdown-item"
              onClick={() => {
                setMenuOpen(false);
                onOpenStyleGuide();
              }}
            >
              <Palette size={15} />
              <span>Lihat Style Guide &amp; Komponen</span>
            </button>
            <button
              type="button"
              className="topbar-dropdown-item"
              onClick={() => {
                setMenuOpen(false);
                onResetPreview();
              }}
            >
              <Sparkles size={15} />
              <span>Mode Preview (Gelombang 1 &amp; 2)</span>
            </button>
            <button
              type="button"
              className="topbar-dropdown-item is-danger"
              onClick={() => {
                setMenuOpen(false);
                onResetTesting();
              }}
            >
              <RotateCcw size={15} />
              <span>Reset User Testing (Hanya Gel. 1)</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
