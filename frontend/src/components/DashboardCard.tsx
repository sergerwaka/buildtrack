import type { ComponentType } from 'react';

interface Props {
  icon: ComponentType<{ size?: number }>;
  label: string;
  value: string | number;
  color?: string;
}

export default function DashboardCard({ icon: Icon, label, value, color = '#f59e0b' }: Props) {
  return (
    <div className="card stat-card">
      <div className="stat-icon" style={{ color, background: `${color}1f` }}>
        <Icon size={22} />
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
