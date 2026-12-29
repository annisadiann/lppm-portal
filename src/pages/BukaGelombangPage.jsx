import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  FileText,
  Layers,
  Lock,
  Send,
} from 'lucide-react';
import {
  ACADEMIC_YEARS,
  SCHEME_TEMPLATES,
} from '../data/initialData';
import { AlertBanner, Button } from '../components/ui/Primitives';
import {
  CurrencyInput,
  DateInput,
  SelectInput,
  TextInput,
} from '../components/ui/FormFields';

function createInitialForm(proposalRubrics = []) {
  const rubricNames = proposalRubrics.map((r) => r.nama);
  return {
    tahunAkademik: ACADEMIC_YEARS[0],
    nama: '',
    tanggalMulai: '',
    batasAkhir: '',
    skema: SCHEME_TEMPLATES.map((tpl) => ({
      key: tpl.key,
      number: tpl.number,
      name: tpl.name,
      pagu: '',
      instrumen: rubricNames.includes(tpl.defaultInstrument)
        ? tpl.defaultInstrument
        : rubricNames[0] || '',
    })),
  };
}

export function BukaGelombangPage({ onCancel, onSubmitWave, proposalRubrics = [] }) {
  const [form, setForm] = useState(() => createInitialForm(proposalRubrics));
  const [errors, setErrors] = useState({});
  const [hasGlobalError, setHasGlobalError] = useState(false);

  const proposalRubricOptions = proposalRubrics.map((r) => r.nama);

  const clearError = (fieldKey) => {
    setErrors((prev) => {
      if (!prev[fieldKey]) return prev;
      const next = { ...prev };
      delete next[fieldKey];
      if (Object.keys(next).length === 0) {
        setHasGlobalError(false);
      }
      return next;
    });
  };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    clearError(key);
  };

  const updateSchemeField = (schemeKey, field, value) => {
    setForm((prev) => ({
      ...prev,
      skema: prev.skema.map((item) =>
        item.key === schemeKey ? { ...item, [field]: value } : item
      ),
    }));
    clearError(`${schemeKey}_${field}`);
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.tahunAkademik) {
      nextErrors.tahunAkademik = 'Bidang ini wajib diisi.';
    }
    if (!form.nama.trim()) {
      nextErrors.nama = 'Bidang ini wajib diisi.';
    }
    if (!form.tanggalMulai) {
      nextErrors.tanggalMulai = 'Bidang ini wajib diisi.';
    }
    if (!form.batasAkhir) {
      nextErrors.batasAkhir = 'Bidang ini wajib diisi.';
    } else if (form.tanggalMulai && form.batasAkhir < form.tanggalMulai) {
      nextErrors.batasAkhir = 'Batas akhir tidak boleh lebih awal dari tanggal mulai.';
    }

    form.skema.forEach((s) => {
      if (s.pagu === '' || Number(s.pagu) <= 0) {
        nextErrors[`${s.key}_pagu`] = 'Bidang ini wajib diisi.';
      }
      if (!s.instrumen) {
        nextErrors[`${s.key}_instrumen`] = 'Bidang ini wajib diisi.';
      }
    });

    setErrors(nextErrors);
    const invalid = Object.keys(nextErrors).length > 0;
    setHasGlobalError(invalid);
    return !invalid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const newWave = {
      id: `wave-${Date.now()}`,
      nama: form.nama.trim(),
      tahunAkademik: form.tahunAkademik,
      tanggalMulai: form.tanggalMulai,
      batasAkhir: form.batasAkhir,
      status: 'Dibuka',
      isNew: true,
      subtitle: '',
      skema: form.skema.map((s) => ({
        ...s,
        pagu: Number(s.pagu),
      })),
    };

    onSubmitWave(newWave);
  };

  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <button type="button" className="breadcrumb-link" onClick={onCancel}>
          Gelombang Pengajuan
        </button>
        <span className="breadcrumb-sep">&gt;</span>
        <span className="breadcrumb-current">Buka Gelombang Baru</span>
      </nav>

      <button type="button" className="back-link" onClick={onCancel}>
        <ArrowLeft size={16} />
        <span>Kembali</span>
      </button>

      <div>
        <h1 className="page-title">Buka Gelombang Baru</h1>
        <p className="page-subtitle">
          Atur periode pendaftaran, rentang batas submit proposal, dan skema riset yang dibuka
          untuk dosen peneliti.
        </p>
      </div>

      <hr className="page-divider" />

      {hasGlobalError && (
        <AlertBanner variant="error" icon={AlertCircle}>
          Data tidak lengkap. Harap isi semua bidang wajib.
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Card 1: Informasi Periode & Identitas */}
        <section className="form-card">
          <div className="form-card-header">
            <FileText size={20} className="form-card-icon" />
            <div>
              <h2 className="form-card-title">Informasi Periode &amp; Identitas</h2>
              <p className="form-card-subtitle">
                Tentukan tahun akademik aktif dan penamaan resmi penerimaan usulan.
              </p>
            </div>
          </div>

          <TextInput
            id="tahun-akademik"
            label="TAHUN AKADEMIK"
            required
            disabled
            value={form.tahunAkademik}
          />

          <TextInput
            id="nama-gelombang"
            label="NAMA GELOMBANG"
            required
            value={form.nama}
            onChange={(val) => updateField('nama', val)}
            placeholder="Contoh: Gelombang 2"
            error={errors.nama}
            helper="Nama ini akan dicantumkan secara resmi pada Surat Keputusan (SK) dan katalog penerimaan dosen."
          />
        </section>

        {/* Card 2: Jadwal Pelaksanaan */}
        <section className="form-card">
          <div className="form-card-header">
            <Calendar size={20} className="form-card-icon" />
            <div>
              <h2 className="form-card-title">Jadwal Pelaksanaan</h2>
              <p className="form-card-subtitle">
                Atur tanggal pembukaan formulir dan tenggat waktu pengumpulan usulan.
              </p>
            </div>
          </div>

          <div className="schedule-grid">
            <div className="schedule-box">
              <DateInput
                id="tanggal-mulai"
                label="TANGGAL MULAI"
                required
                value={form.tanggalMulai}
                onChange={(val) => updateField('tanggalMulai', val)}
                error={errors.tanggalMulai}
              />
            </div>

            <div className="schedule-box">
              <DateInput
                id="batas-akhir"
                label="BATAS AKHIR"
                variant="end"
                required
                min={form.tanggalMulai || undefined}
                value={form.batasAkhir}
                onChange={(val) => updateField('batasAkhir', val)}
                error={errors.batasAkhir}
              />
            </div>
          </div>
        </section>

        {/* Card 3: Skema & Instrumen Penilaian */}
        <section className="form-card">
          <div className="form-card-header">
            <Layers size={20} className="form-card-icon" />
            <div>
              <h2 className="form-card-title">Skema &amp; Instrumen Penilaian</h2>
              <p className="form-card-subtitle">
                Pilih skema pendanaan yang dibuka dan tentukan pagu maksimal per skema serta
                instrumen penilaiannya.
              </p>
            </div>
          </div>

          <div className="scheme-list">
            {form.skema.map((scheme) => (
              <div key={scheme.key} className="scheme-card">
                <div className="scheme-card-head">
                  <span className="scheme-num-badge">{scheme.number}</span>
                  <h3 className="scheme-name">{scheme.name}</h3>
                </div>

                <div className="scheme-fields-grid">
                  <CurrencyInput
                    id={`pagu-${scheme.key}`}
                    label="PAGU MAKSIMAL SKEMA (RP)"
                    required
                    value={scheme.pagu}
                    onChange={(val) => updateSchemeField(scheme.key, 'pagu', val)}
                    placeholder="Masukkan pagu (Rp)"
                    error={errors[`${scheme.key}_pagu`]}
                  />

                  <SelectInput
                    id={`instrumen-${scheme.key}`}
                    label="PILIH INSTRUMEN PENILAIAN"
                    required
                    soft
                    value={scheme.instrumen}
                    onChange={(val) => updateSchemeField(scheme.key, 'instrumen', val)}
                    options={proposalRubricOptions}
                    error={errors[`${scheme.key}_instrumen`]}
                  />
                </div>
              </div>
            ))}
          </div>

          <AlertBanner variant="warning" icon={Lock}>
            <strong>Penguncian Instrumen:</strong> Daftar penilaian yang dipilih akan dikunci
            permanen (Read-Only) oleh sistem begitu gelombang dibuka untuk menjamin integritas
            evaluasi reviewer.
          </AlertBanner>
        </section>

        <div className="form-actions-bar">
          <Button variant="secondary" onClick={onCancel}>
            Batal
          </Button>
          <Button type="submit" variant="primary">
            <Send size={15} />
            <span>Buka Pengajuan</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
