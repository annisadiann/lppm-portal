import React, { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import {
  INITIAL_RUBRICS_PENELITIAN,
  INITIAL_RUBRICS_PROPOSAL,
  INITIAL_WAVES_PREVIEW,
  INITIAL_WAVES_TESTING,
} from './data/initialData';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { GelombangListPage } from './pages/GelombangListPage';
import { BukaGelombangPage } from './pages/BukaGelombangPage';
import { RubrikListPage } from './pages/RubrikListPage';
import { RubrikFormPage } from './pages/RubrikFormPage';
import { RingkasanProposalPage } from './pages/RingkasanProposalPage';
import { RingkasanDanaPage } from './pages/RingkasanDanaPage';
import { ProposalMasukPage } from './pages/ProposalMasukPage';
import { DaftarPenelitianPage } from './pages/DaftarPenelitianPage';
import { HasilReviewPage } from './pages/HasilReviewPage';
import { HasilReviewProposalPage } from './pages/HasilReviewProposalPage';
import { StyleGuideModal } from './components/StyleGuideModal';
import { Toast } from './components/ui/Toast';
import { Button } from './components/ui/Primitives';

const STORAGE_WAVES = 'lppm_portal_waves_v3';
const STORAGE_RUBRICS_PROPOSAL = 'lppm_portal_rubrics_proposal_v2';
const STORAGE_RUBRICS_PENELITIAN = 'lppm_portal_rubrics_penelitian_v2';

const MENU_TITLES = {
  proposal: 'Proposal Masuk',
  review: 'Review & Penilaian',
  penelitian: 'Daftar Penelitian',
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export default function App() {
  const [waves, setWaves] = useState(() => loadJson(STORAGE_WAVES, INITIAL_WAVES_PREVIEW));
  const [proposalRubrics, setProposalRubrics] = useState(() =>
    loadJson(STORAGE_RUBRICS_PROPOSAL, INITIAL_RUBRICS_PROPOSAL)
  );
  const [penelitianRubrics, setPenelitianRubrics] = useState(() =>
    loadJson(STORAGE_RUBRICS_PENELITIAN, INITIAL_RUBRICS_PENELITIAN)
  );

  const [activeMenu, setActiveMenu] = useState('gelombang');
  const [gelombangView, setGelombangView] = useState('list'); // 'list' | 'create'
  const [rubrikView, setRubrikView] = useState({ mode: 'list', rubric: null }); // mode: 'list' | 'create' | 'edit'
  const [recentWaveId, setRecentWaveId] = useState(null);
  const [recentRubricId, setRecentRubricId] = useState(null);
  const [styleGuideOpen, setStyleGuideOpen] = useState(false);
  const [toast, setToast] = useState({
    visible: false,
    title: '',
    message: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WAVES, JSON.stringify(waves));
    } catch {
      // ignore
    }
  }, [waves]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RUBRICS_PROPOSAL, JSON.stringify(proposalRubrics));
    } catch {
      // ignore
    }
  }, [proposalRubrics]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RUBRICS_PENELITIAN, JSON.stringify(penelitianRubrics));
    } catch {
      // ignore
    }
  }, [penelitianRubrics]);

  useEffect(() => {
    if (!toast.visible) return;
    const timer = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
      setRecentWaveId(null);
      setRecentRubricId(null);
    }, 6500);
    return () => clearTimeout(timer);
  }, [toast.visible, toast.message]);

  const showToast = (title, message) => {
    setToast({ visible: true, title, message });
  };

  const handleSelectMenu = (menuId) => {
    setActiveMenu(menuId);
    setGelombangView('list');
    setRubrikView({ mode: 'list', rubric: null });
    setRecentWaveId(null);
    setRecentRubricId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateWave = (newWave) => {
    const cleanWave = { ...newWave, isNew: false };
    setWaves((prev) => [cleanWave, ...prev.map((item) => ({ ...item, isNew: false }))]);
    setRecentWaveId(cleanWave.id);

    // Auto-lock any proposal rubric selected in this newly opened wave
    const usedNames = new Set(cleanWave.skema.map((s) => s.instrumen));
    setProposalRubrics((prev) =>
      prev.map((r) =>
        usedNames.has(r.nama) && !r.digunakanDi
          ? { ...r, digunakanDi: cleanWave.nama, isHighlighted: false }
          : r
      )
    );

    setGelombangView('list');
    setActiveMenu('gelombang');
    showToast(
      'Gelombang Berhasil Dibuka!',
      `${cleanWave.nama} berhasil disimpan dan dibuka untuk Dosen.`
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveRubric = (type, payload, isEdit) => {
    const cleanPayload = { ...payload, isHighlighted: false };
    const setter = type === 'proposal' ? setProposalRubrics : setPenelitianRubrics;
    setter((prev) => {
      const cleared = prev.map((r) => ({ ...r, isHighlighted: false }));
      if (isEdit) {
        return cleared.map((r) => (r.id === cleanPayload.id ? cleanPayload : r));
      }
      return [cleanPayload, ...cleared];
    });

    setRecentRubricId(cleanPayload.id);
    setRubrikView({ mode: 'list', rubric: null });
    showToast('Daftar Penilaian Berhasil Disimpan!', `${cleanPayload.nama} berhasil disimpan.`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetTesting = () => {
    setWaves(INITIAL_WAVES_TESTING);
    setProposalRubrics(INITIAL_RUBRICS_PROPOSAL);
    setPenelitianRubrics(INITIAL_RUBRICS_PENELITIAN);
    setActiveMenu('gelombang');
    setGelombangView('list');
    setRubrikView({ mode: 'list', rubric: null });
    setRecentWaveId(null);
    setRecentRubricId(null);
    showToast(
      'Mode User Testing Siap!',
      'Data direset ke Gelombang 1 agar tester dapat membuat Gelombang 2.'
    );
  };

  const handleResetPreview = () => {
    setWaves(INITIAL_WAVES_PREVIEW);
    setProposalRubrics(INITIAL_RUBRICS_PROPOSAL);
    setPenelitianRubrics(INITIAL_RUBRICS_PENELITIAN);
    setActiveMenu('gelombang');
    setGelombangView('list');
    setRubrikView({ mode: 'list', rubric: null });
    setRecentWaveId('wave-2');
    setRecentRubricId(null);
    showToast(
      'Gelombang Berhasil Dibuka!',
      'Gelombang 2 berhasil disimpan dan dibuka untuk Dosen.'
    );
  };

  const renderMainContent = () => {
    if (activeMenu === 'gelombang') {
      if (gelombangView === 'create') {
        return (
          <BukaGelombangPage
            proposalRubrics={proposalRubrics}
            onCancel={() => {
              setGelombangView('list');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSubmitWave={handleCreateWave}
          />
        );
      }
      return (
        <GelombangListPage
          waves={waves}
          recentWaveId={recentWaveId}
          onOpenCreate={() => {
            setGelombangView('create');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      );
    }

    if (activeMenu === 'rubrik-proposal' || activeMenu === 'rubrik-penelitian') {
      const rubricType = activeMenu === 'rubrik-proposal' ? 'proposal' : 'penelitian';
      const rubrics = rubricType === 'proposal' ? proposalRubrics : penelitianRubrics;

      if (rubrikView.mode === 'create' || rubrikView.mode === 'edit') {
        return (
          <RubrikFormPage
            key={`${rubricType}-${rubrikView.mode}-${rubrikView.rubric?.id || 'new'}`}
            type={rubricType}
            mode={rubrikView.mode}
            initialRubric={rubrikView.rubric}
            onCancel={() => {
              setRubrikView({ mode: 'list', rubric: null });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSave={(payload, isEdit) => handleSaveRubric(rubricType, payload, isEdit)}
          />
        );
      }

      return (
        <RubrikListPage
          key={rubricType}
          type={rubricType}
          rubrics={rubrics}
          recentRubricId={recentRubricId}
          onOpenCreate={() => {
            setRubrikView({ mode: 'create', rubric: null });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenEdit={(rubric) => {
            setRubrikView({ mode: 'edit', rubric });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      );
    }

    if (activeMenu === 'proposal') {
      return <ProposalMasukPage onNotify={showToast} />;
    }

    if (activeMenu === 'review-proposal') {
      return <HasilReviewProposalPage onNotify={showToast} />;
    }

    if (activeMenu === 'review' || activeMenu === 'review-penelitian') {
      return <HasilReviewPage onNotify={showToast} />;
    }

    if (activeMenu === 'penelitian') {
      return <DaftarPenelitianPage onNotify={showToast} />;
    }

    if (activeMenu === 'laporan-proposal') {
      return <RingkasanProposalPage waves={waves} />;
    }

    if (activeMenu === 'laporan-dana') {
      return <RingkasanDanaPage waves={waves} />;
    }

    return (
      <div className="page-container">
        <div className="placeholder-card">
          <div className="placeholder-icon">
            <Layers size={26} />
          </div>
          <h1 className="type-h4" style={{ color: 'var(--blue-800)', marginBottom: 8 }}>
            {MENU_TITLES[activeMenu] || 'Modul Belum Tersedia'}
          </h1>
          <p className="type-body-sm" style={{ color: 'var(--gray-700)', marginBottom: 24 }}>
            Halaman ini merupakan bagian dari navigasi LPPM Portal UTBJ Bandung. Modul interaktif
            yang tersedia saat ini adalah <strong>Gelombang Pengajuan</strong>,{' '}
            <strong>Rubrik Penilaian</strong>, dan <strong>Laporan</strong>.
          </p>
          <Button variant="primary" onClick={() => handleSelectMenu('gelombang')}>
            Kembali ke Gelombang Pengajuan
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="app-shell">
      <Sidebar activeMenu={activeMenu} onSelectMenu={handleSelectMenu} />

      <div className="app-main">
        <Topbar
          onResetTesting={handleResetTesting}
          onResetPreview={handleResetPreview}
          onOpenStyleGuide={() => setStyleGuideOpen(true)}
        />

        <main style={{ flex: 1 }}>{renderMainContent()}</main>
      </div>

      <Toast
        visible={toast.visible}
        title={toast.title}
        message={toast.message}
        onClose={() => {
          setToast((prev) => ({ ...prev, visible: false }));
          setRecentWaveId(null);
          setRecentRubricId(null);
        }}
      />

      <StyleGuideModal open={styleGuideOpen} onClose={() => setStyleGuideOpen(false)} />
    </div>
  );
}
