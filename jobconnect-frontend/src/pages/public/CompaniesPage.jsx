import { useEffect, useState } from 'react';
import { Building2, ExternalLink, MapPin, Search } from 'lucide-react';
import { jobService } from '../../services/jobService';
import Pagination from '../../components/common/Pagination';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import { resolveAssetUrl } from '../../utils/formatters';

export default function CompaniesPage() {
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    jobService
      .getCompanies({ keyword, page, size: 12 })
      .then((res) => {
        if (res?.data) setData(res.data);
      })
      .finally(() => setLoading(false));
  }, [keyword, page]);

  return (
    <div className="container" style={{ padding: '2.25rem 1.25rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Hiring Companies</h1>
          <p className="page-subtitle">Explore organizations actively recruiting on JobConnect</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 280 }}>
          <Search size={17} color="var(--slate-400)" />
          <input
            className="form-input"
            placeholder="Search company, industry, location..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : data.content.length === 0 ? (
        <EmptyState icon={Building2} title="No companies found" description="No companies match your search criteria." />
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.1rem' }}>
            {data.content.map((company) => {
              const logo = resolveAssetUrl(company.companyLogoUrl);
              return (
                <div key={company.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div className="company-avatar">
                      {logo ? <img src={logo} alt={company.companyName} /> : company.companyName?.charAt(0)}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', color: 'var(--navy-900)' }}>{company.companyName}</h3>
                      <span style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
                        {company.industry || 'Technology'}
                      </span>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)', flex: 1 }}>
                    {company.companyDescription?.slice(0, 120) || 'Hiring top talent across engineering and operations.'}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem' }}>
                    <span style={{ color: 'var(--slate-500)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={14} /> {company.companyLocation || 'India'}
                    </span>
                    <span style={{ color: 'var(--blue-600)', fontWeight: 600 }}>
                      {company.activeJobsCount} Open Jobs
                    </span>
                  </div>
                  {company.companyWebsite && (
                    <a
                      href={company.companyWebsite}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      Website <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalElements={data.totalElements}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
