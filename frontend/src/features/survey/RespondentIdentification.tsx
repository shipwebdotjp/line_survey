import React, { useState } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
import type { Respondent, IdentifyStatus } from './types';

const DEFAULT_HONORIFICS = ['さん', '様', '先生'];

interface RespondentIdentificationProps {
  status: IdentifyStatus;
  respondent: Respondent | null;
  onManualSubmit: (data: { name: string; email: string; honorific: string }) => void;
  isSubmitting: boolean;
  submitError: string | null;
  honorificOptions?: string[];
}

const RespondentIdentification: React.FC<RespondentIdentificationProps> = ({
  status,
  respondent,
  onManualSubmit,
  isSubmitting,
  submitError,
  honorificOptions = DEFAULT_HONORIFICS,
}) => {
  // const navigate = useNavigate();
  // const location = useLocation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    honorific: honorificOptions[0] ?? '',
  });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const isReadOnly = status === 'existing' || status === 'matched' || status === 'manual_saved';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { name?: string; email?: string } = {};
    if (!formData.name.trim()) {
      newErrors.name = 'お名前は必須です。';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'メールアドレスは必須です。';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    onManualSubmit(formData);
  };

  const displayData = isReadOnly && respondent ? respondent : formData;

  if (isReadOnly) {
    return (
      <div className="public-identification-container">
        <h2 className="public-identification-title">ご本人情報の確認</h2>
        <div className="public-form-group">
          <label className="public-form-label">お名前</label>
          <div className="public-form-readonly-value">{displayData.name} {displayData.honorific}</div>
        </div>
        <div className="public-form-group">
          <label className="public-form-label">メールアドレス</label>
          <div className="public-form-readonly-value">{displayData.email}</div>
        </div>
        <p className="public-form-help">
          {status === 'manual_saved' ? 'お名前とメールアドレスを保存しました。' : 'ご自分の情報が正しいかどうかをご確認ください。'}
        </p>
      </div>
    );
  }

  return (
    <div className="public-identification-container">
      <h2 className="public-identification-title">ご本人情報の入力</h2>
      {submitError && (
        <div className="public-error-message">
          {submitError}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div className="public-form-group">
          <label htmlFor="name" className="public-form-label">お名前</label>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`public-form-control ${errors.name ? 'has-error' : ''}`}
              />
              {errors.name && <div className="public-form-error-text">{errors.name}</div>}
            </div>
            <select
              name="honorific"
              value={formData.honorific}
              onChange={handleChange}
              className="public-form-control"
              style={{ width: 'auto' }}
            >
              {honorificOptions.map((honorific) => (
                <option key={honorific} value={honorific}>
                  {honorific}
                </option>
              ))}
              <option value="">（なし）</option>
            </select>
          </div>
        </div>
        <div className="public-form-group">
          <label htmlFor="email" className="public-form-label">メールアドレス</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`public-form-control ${errors.email ? 'has-error' : ''}`}
          />
          {errors.email && <div className="public-form-error-text">{errors.email}</div>}
        </div>
        <button
          type="submit"
          className="public-btn public-btn-primary public-btn-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? '送信中...' : '保存して回答へ進む'}
        </button>
      </form>
    </div>
  );
};

export default RespondentIdentification;
