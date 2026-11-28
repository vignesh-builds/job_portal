import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Trash2, Users } from 'lucide-react';
import { recruiterService } from '../../services/recruiterService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { formatDate, formatEnumLabel } from '../../utils/formatters';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function ManageJobsPage() {
  const [jobsPage, setJobsPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadJobs = () => {
    setLoading(true);
    recruiterService
      .getMyJobs({ page, size: 10 })
      .then((res) => {
        if (res?.data) setJobsPage(res.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadJobs();
  }, [page]);

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'ACTIVE' ? 'CLOSED' : 'ACTIVE';
    try {
      await recruiterService.updateJobStatus(job.id, nextStatus);
      toast.success(`Job marked as ${nextStatus}`);
      loadJobs();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async (jobId) => {
    try {
      await recruiterService.deleteJob(jobId);
      toast.info('Job deleted');
      loadJobs();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingSkeleton rows={4} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Job Postings</h1>
          <p className="page-subtitle">Review applicants, toggle job availability, or remove listings</p>
        </div>
        <Link to="/recruiter/jobs/create" className="btn btn-primary btn-sm">
          <PlusCircle size={15} /> Post New Job
        </Link>
      </div>

      {jobsPage.content.length === 0 ? (
        <EmptyState
          title="No job postings yet"
          description="Create your first job opening to start receiving candidate applications."
          action={
            <Link to="/recruiter/jobs/create" className="btn btn-primary btn-sm">
              Post a Job
            </Link>
          }
        />
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {jobsPage.content.map((job) => (
              <div key={job.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h3 style={{ color: 'var(--navy-900)', marginBottom: 4 }}>{job.title}</h3>
                    <div style={{ fontSize: '0.86rem', color: 'var(--slate-600)' }}>
                      {job.location} • {formatEnumLabel(job.jobType)} • Deadline: {formatDate(job.applicationDeadline)}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.55rem' }}>
                      <Badge status={job.status} />
                      <Badge status={job.approvalStatus} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                    <Link to={`/recruiter/jobs/${job.id}/applicants`} className="btn btn-primary btn-sm">
                      <Users size={15} /> Applicants ({job.applicantCount})
                    </Link>
                    <button className="btn btn-outline btn-sm" onClick={() => handleToggleStatus(job)}>
                      {job.status === 'ACTIVE' ? 'Close Job' : 'Activate Job'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(job.id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination
            page={jobsPage.page}
            totalPages={jobsPage.totalPages}
            totalElements={jobsPage.totalElements}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
