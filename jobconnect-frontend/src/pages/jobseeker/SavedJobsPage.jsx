import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { jobSeekerService } from '../../services/jobSeekerService';
import { useToast } from '../../context/ToastContext';
import JobCard from '../../components/jobs/JobCard';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function SavedJobsPage() {
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadSaved = () => {
    jobSeekerService
      .getSavedJobs()
      .then((res) => setSaved(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleUnsave = async (job) => {
    await jobSeekerService.removeSavedJob(job.id);
    toast.info('Job removed from bookmarks');
    loadSaved();
  };

  if (loading) return <LoadingSkeleton rows={3} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Saved Jobs</h1>
          <p className="page-subtitle">Bookmarked roles you plan to apply for</p>
        </div>
      </div>

      {saved.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs yet"
          description="Bookmark interesting jobs while browsing to review and apply later."
          action={
            <Link to="/jobs" className="btn btn-primary btn-sm">
              Explore Jobs
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '1rem' }}>
          {saved.map((item) => (
            <JobCard key={item.id} job={item.job} showSave onToggleSave={handleUnsave} />
          ))}
        </div>
      )}
    </div>
  );
}
