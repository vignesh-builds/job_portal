import { useEffect, useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function AdminJobsPage() {
  const [jobsPage, setJobsPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [approvalStatus, setApprovalStatus] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadJobs = () => {
    setLoading(true);
    adminService
      .getJobs({ approvalStatus: approvalStatus || undefined, page, size: 10 })
      .then((res) => {
        if (res?.data) setJobsPage(res.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadJobs();
  }, [approvalStatus, page]);

  const handleApprove = async (id) => {
    try {
      await adminService.approveJob(id);
      toast.success('Job posting approved');
      loadJobs();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleReject = async (id) => {
    try {
      await adminService.rejectJob(id);
      toast.info('Job posting rejected');
      loadJobs();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminService.deleteJob(id);
      toast.info('Job deleted');
      loadJobs();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Job Postings & Moderation</h1>
          <p className="page-subtitle">Approve pending jobs, reject policy violations, or delete listings</p>
        </div>
        <select
          className="form-select"
          style={{ width: 200 }}
          value={approvalStatus}
          onChange={(e) => {
            setApprovalStatus(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All Approval States</option>
          <option value="PENDING">Pending Approval</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {jobsPage.content.map((job) => (
            <div key={job.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ color: 'var(--navy-900)' }}>{job.title}</h3>
                <div style={{ fontSize: '0.86rem', color: 'var(--slate-600)' }}>
                  {job.companyName} • {job.location} • Posted {formatDate(job.createdAt)}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 6 }}>
                  <Badge status={job.approvalStatus} />
                  <Badge status={job.status} />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {job.approvalStatus !== 'APPROVED' && (
                  <button className="btn btn-success btn-sm" onClick={() => handleApprove(job.id)}>
                    <Check size={15} /> Approve
                  </button>
                )}
                {job.approvalStatus !== 'REJECTED' && (
                  <button className="btn btn-outline btn-sm" onClick={() => handleReject(job.id)}>
                    <X size={15} /> Reject
                  </button>
                )}
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(job.id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}

          <Pagination
            page={jobsPage.page}
            totalPages={jobsPage.totalPages}
            totalElements={jobsPage.totalElements}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
