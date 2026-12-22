import {
  Briefcase,
  Building2,
  Car,
  Film,
  GraduationCap,
  HeartPulse,
  Laptop,
  Package,
  Plane,
  Receipt,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/constants';

const CATEGORY_ICON_MAP = {
  Food: Utensils,
  Shopping: ShoppingBag,
  Transportation: Car,
  Education: GraduationCap,
  Healthcare: HeartPulse,
  Entertainment: Film,
  Bills: Receipt,
  Travel: Plane,
  Others: Package,
  Salary: Briefcase,
  Freelancing: Laptop,
  Business: Building2,
  'Investment Returns': TrendingUp,
  Other: Sparkles,
};

export function getCategoryIcon(category) {
  return CATEGORY_ICON_MAP[category] || Package;
}

export default function CategoryBadge({ category, showText = true, size = 'md' }) {
  const Icon = getCategoryIcon(category);
  const color = CATEGORY_COLORS[category] || '#64748B';
  const iconBoxSize = size === 'sm' ? 24 : 28;
  const iconSize = size === 'sm' ? 13 : 14;

  return (
    <span className="category-badge-wrap">
      <span
        className="category-icon-tile"
        style={{
          width: iconBoxSize,
          height: iconBoxSize,
          backgroundColor: `${color}1A`,
          color,
        }}
      >
        <Icon size={iconSize} />
      </span>
      {showText && <span className="category-badge-label">{category}</span>}
    </span>
  );
}
