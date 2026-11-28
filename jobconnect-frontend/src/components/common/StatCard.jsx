import './StatCard.css';

export default function StatCard({ title, value, icon: Icon, accentBg, accentColor }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-card-label">{title}</div>
        <div className="stat-card-value">{value ?? 0}</div>
      </div>
      {Icon && (
        <div
          className="stat-card-icon"
          style={{
            backgroundColor: accentBg || undefined,
            color: accentColor || undefined,
          }}
        >
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
