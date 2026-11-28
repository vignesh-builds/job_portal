import './Badge.css';
import { formatEnumLabel } from '../../utils/formatters';

const STATUS_VARIANT = {
  ACTIVE: 'green',
  APPROVED: 'green',
  HIRED: 'green',
  SHORTLISTED: 'green',
  COMPLETED: 'green',
  PENDING: 'amber',
  UNDER_REVIEW: 'amber',
  INTERVIEW_SCHEDULED: 'blue',
  SCHEDULED: 'blue',
  APPLIED: 'blue',
  REJECTED: 'red',
  CLOSED: 'red',
  CANCELLED: 'red',
  WITHDRAWN: 'slate',
  EXPIRED: 'slate',
};

export default function Badge({ status, label, variant }) {
  const resolvedVariant = variant || STATUS_VARIANT[status] || 'slate';
  return <span className={`badge badge-${resolvedVariant}`}>{label || formatEnumLabel(status)}</span>;
}
