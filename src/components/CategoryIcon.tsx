import React from 'react';
import {
  UtensilsCrossed,
  ShoppingCart,
  Home,
  Car,
  Film,
  ShoppingBag,
  Zap,
  HeartPulse,
  Sparkles,
  Plane,
  GraduationCap,
  Layers,
  Briefcase,
  Laptop,
  TrendingUp,
  Gift,
  Coins,
  DollarSign,
  Wallet,
  Coffee,
  Fuel,
  Dumbbell,
  ShieldCheck,
  Tag,
  CircleDot,
  Smile,
  LucideIcon
} from 'lucide-react';

interface CategoryIconProps {
  name?: string;
  className?: string;
  size?: number;
}

const ICON_MAP: Record<string, LucideIcon> = {
  UtensilsCrossed,
  ShoppingCart,
  Home,
  Car,
  Film,
  ShoppingBag,
  Zap,
  HeartPulse,
  Sparkles,
  Plane,
  GraduationCap,
  Layers,
  Briefcase,
  Laptop,
  TrendingUp,
  Gift,
  Coins,
  DollarSign,
  Wallet,
  Coffee,
  Fuel,
  Dumbbell,
  ShieldCheck,
  Tag,
  Smile,
};

export const AVAILABLE_CATEGORY_ICONS = Object.keys(ICON_MAP);

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  name,
  className = 'w-5 h-5',
  size = 20,
}) => {
  if (!name) {
    return <CircleDot className={className} size={size} />;
  }

  const IconComponent = ICON_MAP[name] || CircleDot;
  return <IconComponent className={className} size={size} />;
};
