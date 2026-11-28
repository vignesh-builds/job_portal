import { useEffect, useState } from 'react';
import { Download, FileText, Trash2, Upload } from 'lucide-react';
import { jobSeekerService } from '../../services/jobSeekerService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function SeekerResumePage() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();

  const loadResume = async () => {
    try {
      const res = await jobSeekerService.getResume();
      setResume(res.data);
    } catch {
      setResume(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResume();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file (.pdf)');
      return;
    }
    setUploading(true);
    try {
      const res = await jobSeekerService.uploadResume(file);
      setResume(res.data);
      toast.success('Resume uploaded successfully!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Resume upload failed'));
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const blob = await jobSeekerService.downloadResume();
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', resume?.fileName || 'resume.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Download failed'));
    }
  };

  const handleDelete = async () => {
    try {
      await jobSeekerService.deleteResume();
      setResume(null);
      toast.info('Resume deleted');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingSkeleton rows={3} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Resume Management</h1>
          <p className="page-subtitle">Upload your primary PDF resume (max 5MB) for one-click job applications</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 680 }}>
        {resume ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--slate-200)', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div className="stat-card-icon">
                <FileText size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{resume.fileName}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
                  {(resume.fileSize / 1024).toFixed(1)} KB • Uploaded {formatDate(resume.uploadedAt)}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-outline btn-sm" onClick={handleDownload}>
                <Download size={15} /> Download
              </button>
              <button className="btn btn-danger btn-sm" onClick={handleDelete}>
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </div>
        ) : (
          <p style={{ color: 'var(--slate-600)', marginBottom: '1rem' }}>
            No resume uploaded yet. Upload a PDF document below to start applying for jobs.
          </p>
        )}

        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          <Upload size={16} /> {uploading ? 'Uploading...' : resume ? 'Replace PDF Resume' : 'Upload PDF Resume'}
          <input type="file" accept="application/pdf" hidden onChange={handleUpload} disabled={uploading} />
        </label>
      </div>
    </div>
  );
}
