import React from 'react';
import { cn } from '@/lib/utils';

interface CurrencyDisplayProps {
  amount: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSymbol?: boolean;
}

export const CurrencyDisplay: React.FC<CurrencyDisplayProps> = ({
  amount,
  className,
  size = 'md',
  showSymbol = true,
}) => {
  const formatted = new Intl.NumberFormat('en-GH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl font-semibold',
    xl: 'text-3xl font-bold tracking-tight',
  };

  return (
    <span className={cn('inline-flex items-baseline font-mono', sizeClasses[size], className)}>
      {showSymbol && <span className="text-[0.7em] mr-1 opacity-70 font-sans">₵</span>}
      {formatted}
    </span>
  );
};
