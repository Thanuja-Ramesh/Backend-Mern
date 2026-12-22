import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

export default function SummaryCard({
  title,
  value,
  subtext,
  icon: Icon,
  tone = 'navy',
  valueColor,
  trend,
}) {
  return (
    <div className={`card card-hover summary-card tone-${tone}`}>
      <div className="summary-card-top">
        <span className="summary-title">{title}</span>
        {Icon && (
          <div className={`summary-icon ${tone}`}>
            <Icon size={19} />
          </div>
        )}
      </div>

      <div
        className="summary-value"
        style={valueColor ? { color: valueColor } : undefined}
      >
        {value}
      </div>

      {(subtext || trend) && (
        <div className="summary-footer">
          {subtext && <div className="summary-subtext">{subtext}</div>}
          {trend && (
            <span className={`trend-pill ${trend.tone || 'neutral'}`}>
              {trend.direction === 'up' && <ArrowUpRight size={12} />}
              {trend.direction === 'down' && <ArrowDownRight size={12} />}
              <span>{trend.text}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
