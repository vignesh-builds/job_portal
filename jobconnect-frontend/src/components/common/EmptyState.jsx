import { FolderOpen } from 'lucide-react';
import './EmptyState.css';

export default function EmptyState({ title, description, action, icon: Icon = FolderOpen }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={24} />
      </div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
