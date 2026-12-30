import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileText,
  FlaskConical,
  Inbox,
  MessageSquareText,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'gelombang', label: 'Gelombang Pengajuan', icon: CalendarDays },
  { id: 'proposal', label: 'Proposal Masuk', icon: Inbox },
  {
    id: 'review',
    label: 'Review & Penilaian',
    icon: MessageSquareText,
    children: [
      { id: 'review-proposal', label: 'Hasil Review Proposal' },
      { id: 'review-penelitian', label: 'Hasil Review Penelitian' },
    ],
  },
  { id: 'penelitian', label: 'Daftar Penelitian', icon: FlaskConical },
  {
    id: 'rubrik',
    label: 'Rubrik Penilaian',
    icon: ClipboardList,
    children: [
      { id: 'rubrik-proposal', label: 'Daftar Penilaian Proposal' },
      { id: 'rubrik-penelitian', label: 'Daftar Penilaian Penelitian' },
    ],
  },
  {
    id: 'laporan',
    label: 'Laporan',
    icon: FileText,
    children: [
      { id: 'laporan-proposal', label: 'Ringkasan Proposal' },
      { id: 'laporan-dana', label: 'Ringkasan Dana Penelitian' },
    ],
  },
];

export function Sidebar({ activeMenu, onSelectMenu }) {
  const [expanded, setExpanded] = useState({
    review: false,
    rubrik: false,
    laporan: false,
  });

  useEffect(() => {
    NAV_ITEMS.forEach((item) => {
      if (item.children?.some((c) => c.id === activeMenu)) {
        setExpanded((prev) => (prev[item.id] ? prev : { ...prev, [item.id]: true }));
      }
    });
  }, [activeMenu]);

  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className="sidebar" aria-label="Navigasi utama">
      <div className="sidebar-brand">
        <img src="/logo-utbj.png?v=2" alt="Logo UTBJ Bandung" className="sidebar-logo" />
        <div className="sidebar-brand-text">
          <span className="sidebar-brand-title">LPPM PORTAL</span>
          <span className="sidebar-brand-subtitle">UTBJ BANDUNG</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">MENU OPERASIONAL</div>
        <ul className="sidebar-menu">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const hasChildren = Boolean(item.children?.length);
            const isActive = !hasChildren && activeMenu === item.id;
            const isOpen = Boolean(expanded[item.id]);

            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`sidebar-item-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    if (hasChildren) {
                      toggleExpand(item.id);
                    } else {
                      onSelectMenu(item.id);
                    }
                  }}
                >
                  <span className="sidebar-item-left">
                    <Icon size={18} strokeWidth={1.9} />
                    <span>{item.label}</span>
                  </span>
                  {hasChildren && (
                    <ChevronDown
                      size={16}
                      className={`sidebar-chevron ${isOpen ? 'is-open' : ''}`}
                    />
                  )}
                </button>

                {hasChildren && isOpen && (
                  <ul className="sidebar-submenu">
                    {item.children.map((child) => (
                      <li key={child.id}>
                        <button
                          type="button"
                          className={`sidebar-subitem-btn ${
                            activeMenu === child.id ? 'is-active' : ''
                          }`}
                          onClick={() => onSelectMenu(child.id)}
                        >
                          <span className="sidebar-subdot" />
                          <span>{child.label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
