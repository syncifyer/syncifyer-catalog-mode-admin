import { Card, CardBody } from "@syncifyer/react";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
}

/** One number on the dashboard. */
const StatCard = ({ label, value, hint }: StatCardProps) => (
  <Card>
    <CardBody>
      <div className="synccm-stat-label">{label}</div>
      <div className="synccm-stat-value">{value}</div>
      {hint && <div className="synccm-stat-hint">{hint}</div>}
    </CardBody>
  </Card>
);

export default StatCard;
