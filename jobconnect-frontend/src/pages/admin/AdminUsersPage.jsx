import { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { formatDate, formatEnumLabel } from '../../utils/formatters';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function AdminUsersPage() {
  const [usersPage, setUsersPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [keyword, setKeyword] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadUsers = () => {
    setLoading(true);
    adminService
      .getUsers({ keyword: keyword || undefined, role: role || undefined, page, size: 10 })
      .then((res) => {
        if (res?.data) setUsersPage(res.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, [keyword, role, page]);

  const handleToggleActive = async (user) => {
    try {
      await adminService.updateUserStatus(user.id, !user.isActive);
      toast.success(`User ${!user.isActive ? 'activated' : 'deactivated'}`);
      loadUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Search users, filter by role, and manage account access</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <input
            className="form-input"
            style={{ width: 220 }}
            placeholder="Search name or email..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
          />
          <select
            className="form-select"
            style={{ width: 170 }}
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All Roles</option>
            <option value="JOB_SEEKER">Job Seeker</option>
            <option value="RECRUITER">Recruiter</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--slate-200)', color: 'var(--slate-600)' }}>
                <th style={{ padding: '0.75rem' }}>Name</th>
                <th style={{ padding: '0.75rem' }}>Email</th>
                <th style={{ padding: '0.75rem' }}>Role</th>
                <th style={{ padding: '0.75rem' }}>Joined</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {usersPage.content.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--slate-100)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 600 }}>{u.fullName}</td>
                  <td style={{ padding: '0.75rem' }}>{u.email}</td>
                  <td style={{ padding: '0.75rem' }}>{formatEnumLabel(u.role)}</td>
                  <td style={{ padding: '0.75rem' }}>{formatDate(u.createdAt)}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <Badge status={u.isActive ? 'ACTIVE' : 'CLOSED'} label={u.isActive ? 'Active' : 'Inactive'} />
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <button
                      className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => handleToggleActive(u)}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <Pagination
            page={usersPage.page}
            totalPages={usersPage.totalPages}
            totalElements={usersPage.totalElements}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
