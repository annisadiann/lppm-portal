import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  FileText,
  List,
  Plus,
  Trash2,
} from 'lucide-react';
import { AlertBanner, Button } from '../components/ui/Primitives';
import { FieldError, FieldLabel, TextInput } from '../components/ui/FormFields';

function createBlankQuestion(index) {
  return {
    id: `q-${Date.now()}-${index}`,
    text: '',
    choices: [
      { text: '', score: 5 },
      { text: '', score: 4 },
      { text: '', score: 3 },
      { text: '', score: 2 },
      { text: '', score: 1 },
    ],
  };
}

export function RubrikFormPage({
  type = 'proposal', // 'proposal' | 'penelitian'
  mode = 'create', // 'create' | 'edit'
  initialRubric = null,
  onCancel,
  onSave,
}) {
  const isProposal = type === 'proposal';
  const isEdit = mode === 'edit' && Boolean(initialRubric);

  const [nama, setNama] = useState(isEdit ? initialRubric.nama : '');
  const [questions, setQuestions] = useState(() => {
    if (isEdit && initialRubric.questions?.length) {
      return initialRubric.questions.map((q) => ({
        ...q,
        choices: q.choices.map((c) => ({ ...c })),
      }));
    }
    return [createBlankQuestion(1)];
  });

  // Single-open accordion: only 1 question card is expanded at a time, others auto-collapse
  const [expandedId, setExpandedId] = useState(() => {
    if (isEdit && initialRubric?.questions?.length) {
      return initialRubric.questions[0].id;
    }
    return null;
  });

  const [errors, setErrors] = useState({});
  const [hasGlobalError, setHasGlobalError] = useState(false);

  const activeExpandedId =
    expandedId && questions.some((q) => q.id === expandedId)
      ? expandedId
      : questions[0]?.id;

  const listLabel = isProposal ? 'Daftar Penilaian Proposal' : 'Daftar Penilaian Penelitian';
  const breadcrumbEnd = isEdit ? 'Edit Daftar' : 'Buat Daftar Baru';
  const pageTitle = isEdit ? 'Edit Daftar Penilaian' : 'Buat Daftar Penilaian';
  const pageSubtitle = isEdit
    ? 'Ubah, tambah, atau hapus pertanyaan dan pilihan ganda sebelum daftar digunakan pada suatu gelombang.'
    : 'Susun daftar poin penilaian beserta pilihan ganda dan nilainya untuk digunakan reviewer.';

  const namePlaceholder = isProposal
    ? 'Contoh: Rubrik Penilaian Reviewer Umum'
    : 'Contoh: Rubrik Penilaian Laporan Kemajuan';
  const questionPlaceholder = isProposal
    ? 'Contoh : Kejelasan rumusan masalah penelitian'
    : 'Contoh : Kejelasan pelaksanaan dengan jadwal penelitian';

  const clearError = (key) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      if (Object.keys(next).length === 0) setHasGlobalError(false);
      return next;
    });
  };

  const handleQuestionTextChange = (qId, val) => {
    setQuestions((prev) => prev.map((q) => (q.id === qId ? { ...q, text: val } : q)));
    clearError(`q_${qId}`);
  };

  const handleChoiceTextChange = (qId, cIdx, val) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === qId
          ? {
              ...q,
              choices: q.choices.map((c, idx) => (idx === cIdx ? { ...c, text: val } : c)),
            }
          : q
      )
    );
    clearError(`c_${qId}_${cIdx}`);
  };

  const handleAddQuestion = () => {
    const nextQ = createBlankQuestion(questions.length + 1);
    setQuestions((prev) => [...prev, nextQ]);
    setExpandedId(nextQ.id);
  };

  const handleDeleteQuestion = (qId) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => {
      const next = prev.filter((q) => q.id !== qId);
      if (activeExpandedId === qId && next.length > 0) {
        setExpandedId(next[0].id);
      }
      return next;
    });
  };

  const validate = () => {
    const nextErrors = {};
    if (!nama.trim()) {
      nextErrors.nama = 'Bidang ini wajib diisi.';
    }

    let firstErrorQuestionId = null;
    questions.forEach((q) => {
      if (!q.text.trim()) {
        nextErrors[`q_${q.id}`] = 'Pertanyaan penilaian wajib diisi.';
        if (!firstErrorQuestionId) firstErrorQuestionId = q.id;
      }
      q.choices.forEach((c, cIdx) => {
        if (!c.text.trim()) {
          nextErrors[`c_${q.id}_${cIdx}`] = 'Teks pilihan wajib diisi.';
          if (!firstErrorQuestionId) firstErrorQuestionId = q.id;
        }
      });
    });

    setErrors(nextErrors);
    const invalid = Object.keys(nextErrors).length > 0;
    setHasGlobalError(invalid);
    if (invalid && firstErrorQuestionId) {
      setExpandedId(firstErrorQuestionId);
    }
    return !invalid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const payload = {
      id: isEdit ? initialRubric.id : `rub-${type}-${Date.now()}`,
      nama: nama.trim(),
      digunakanDi: null,
      isHighlighted: true,
      questions: questions.map((q) => ({
        ...q,
        text: q.text.trim(),
        choices: q.choices.map((c, idx) => ({
          text: c.text.trim(),
          score: c.score === '' ? 5 - idx : Number(c.score),
        })),
      })),
    };

    onSave(payload, isEdit);
  };

  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <span className="breadcrumb-link" style={{ cursor: 'default' }}>
          Rubrik Penilaian
        </span>
        <span className="breadcrumb-sep">&gt;</span>
        <button type="button" className="breadcrumb-link" onClick={onCancel}>
          {listLabel}
        </button>
        <span className="breadcrumb-sep">&gt;</span>
        <span className="breadcrumb-current">{breadcrumbEnd}</span>
      </nav>

      <button type="button" className="back-link" onClick={onCancel}>
        <ArrowLeft size={16} />
        <span>Kembali</span>
      </button>

      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">{pageTitle}</h1>
        <p className="page-subtitle">{pageSubtitle}</p>
      </div>

      {hasGlobalError && (
        <AlertBanner variant="error" icon={AlertCircle}>
          Data tidak lengkap. Harap isi nama daftar penilaian, semua pertanyaan, dan pilihan ganda.
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Card 1: Informasi Daftar */}
        <section className="form-card">
          <div className="form-card-header">
            <div className="form-card-icon-box">
              <FileText size={18} />
            </div>
            <div>
              <h2 className="form-card-title">Informasi Daftar</h2>
              <p className="form-card-subtitle">Tentukan nama resmi daftar penilaian.</p>
            </div>
          </div>

          <TextInput
            id="nama-daftar-penilaian"
            label="NAMA DAFTAR PENILAIAN"
            required
            value={nama}
            onChange={(val) => {
              setNama(val);
              clearError('nama');
            }}
            placeholder={namePlaceholder}
            error={errors.nama}
          />
        </section>

        {/* Card 2: Poin Penilaian */}
        <section className="form-card">
          <div className="form-card-header">
            <div className="form-card-icon-box">
              <List size={18} />
            </div>
            <div>
              <h2 className="form-card-title">Poin Penilaian</h2>
              <p className="form-card-subtitle">
                {isEdit
                  ? 'Tambahkan pertanyaan penilaian, lalu buat pilihan ganda sesuaikan dengan nilainya.'
                  : 'Tambahkan pertanyaan penilaian, lalu buat pilihan ganda beserta nilainya.'}
              </p>
            </div>
          </div>

          {questions.map((q, qIdx) => {
            const isExpanded = q.id === activeExpandedId;
            const hasAnyChoiceError = q.choices.some((_, cIdx) => errors[`c_${q.id}_${cIdx}`]);

            if (!isExpanded) {
              return (
                <div
                  key={q.id}
                  className="question-card is-collapsed"
                  onClick={() => setExpandedId(q.id)}
                >
                  <div className="question-collapsed-left">
                    <span className="question-num-pill">{qIdx + 1}</span>
                    <span className="question-collapsed-title">
                      {q.text.trim() || `Pertanyaan ${qIdx + 1} (belum diisi)`}
                    </span>
                  </div>
                  <div className="question-collapsed-right">
                    <span className="question-choice-count">{q.choices.length} pilihan</span>
                    <ChevronDown size={16} style={{ color: 'var(--gray-700)' }} />
                    <button
                      type="button"
                      className="icon-btn-trash"
                      disabled={questions.length <= 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteQuestion(q.id);
                      }}
                      aria-label={`Hapus pertanyaan ${qIdx + 1}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div key={q.id} className="question-card">
                <div className="question-card-top">
                  <span className="question-num-pill">{qIdx + 1}</span>
                  <button
                    type="button"
                    className="icon-btn-trash"
                    disabled={questions.length <= 1}
                    onClick={() => handleDeleteQuestion(q.id)}
                    aria-label={`Hapus pertanyaan ${qIdx + 1}`}
                    title={
                      questions.length <= 1 ? 'Minimal 1 pertanyaan' : 'Hapus pertanyaan'
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="form-field">
                  <FieldLabel
                    label="PERTANYAAN PENILAIAN"
                    required
                    htmlFor={`q-text-${q.id}`}
                  />
                  <input
                    id={`q-text-${q.id}`}
                    type="text"
                    className={`form-input ${errors[`q_${q.id}`] ? 'is-error' : ''}`}
                    value={q.text}
                    onChange={(e) => handleQuestionTextChange(q.id, e.target.value)}
                    placeholder={questionPlaceholder}
                  />
                  <FieldError message={errors[`q_${q.id}`]} />
                </div>

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <FieldLabel label="PILIHAN GANDA & NILAI" required />
                  <div className="choice-list">
                    {q.choices.map((choice, cIdx) => (
                      <div key={cIdx} className="choice-row">
                        <input
                          type="text"
                          className={`form-input ${
                            errors[`c_${q.id}_${cIdx}`] ? 'is-error' : ''
                          }`}
                          value={choice.text}
                          onChange={(e) =>
                            handleChoiceTextChange(q.id, cIdx, e.target.value)
                          }
                          placeholder="Teks Pilihan"
                        />
                        <div
                          className="choice-score-box"
                          aria-label={`Nilai tetap ${5 - cIdx}`}
                        >
                          {5 - cIdx}
                        </div>
                      </div>
                    ))}
                  </div>
                  {hasAnyChoiceError && (
                    <FieldError message="Harap lengkapi semua teks pilihan ganda." />
                  )}
                </div>
              </div>
            );
          })}

          <button
            type="button"
            className="add-question-dashed-btn"
            onClick={handleAddQuestion}
          >
            <Plus size={16} />
            <span>Tambah Pertanyaan</span>
          </button>
        </section>

        <div className="form-actions-bar">
          <Button variant="secondary" onClick={onCancel}>
            Batal
          </Button>
          <Button type="submit" variant="primary" style={{ minWidth: 110 }}>
            Simpan
          </Button>
        </div>
      </form>
    </div>
  );
}
