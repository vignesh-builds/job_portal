import { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { recruiterService } from '../../services/recruiterService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { resolveAssetUrl } from '../../utils/formatters';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function CompanyProfilePage() {
  const [form, setForm] = useState(null);
  const [logoUrl, setLogoUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    recruiterService
      .getProfile()
      .then((res) => {
        const p = res.data;
        setLogoUrl(p.companyLogoUrl);
        setForm({
          fullName: p.fullName || '',
          companyName: p.companyName || '',
          companyWebsite: p.companyWebsite || '',
          industry: p.industry || '',
          companyLocation: p.companyLocation || '',
          companySize: p.companySize || '11-50',
          companyDescription: p.companyDescription || '',
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await recruiterService.updateProfile(form);
      toast.success('Company profile updated!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await recruiterService.uploadLogo(file);
      setLogoUrl(res.data.companyLogoUrl);
      toast.success('Company logo updated!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading || !form) return <LoadingSkeleton rows={4} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Company Profile</h1>
          <p className="page-subtitle">Manage your employer branding visible to candidates</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="company-avatar" style={{ width: 64, height: 64 }}>
            {logoUrl ? <img src={resolveAssetUrl(logoUrl)} alt="Logo" /> : form.companyName?.charAt(0)}
          </div>
          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> Upload Company Logo
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={handleLogoUpload} />
          </label>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Recruiter Name *</label>
            <input
              required
              className="form-input"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Company Name *</label>
            <input
              required
              className="form-input"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Industry</label>
            <input
              className="form-input"
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Headquarters Location</label>
            <input
              className="form-input"
              value={form.companyLocation}
              onChange={(e) => setForm({ ...form, companyLocation: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Website URL</label>
            <input
              className="form-input"
              placeholder="https://company.com"
              value={form.companyWebsite}
              onChange={(e) => setForm({ ...form, companyWebsite: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Company Size</label>
            <select
              className="form-select"
              value={form.companySize}
              onChange={(e) => setForm({ ...form, companySize: e.target.value })}
            >
              <option value="1-10">1-10</option>
              <option value="11-50">11-50</option>
              <option value="51-200">51-200</option>
              <option value="201-500">201-500</option>
              <option value="500+">500+</option>
            </select>
          </div>

          <div className="form-group full-width">
            <label className="form-label">Company Description</label>
            <textarea
              className="form-textarea"
              value={form.companyDescription}
              onChange={(e) => setForm({ ...form, companyDescription: e.target.value })}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={16} /> {saving ? 'Saving...' : 'Save Company Profile'}
        </button>
      </form>
    </div>
  );
}
