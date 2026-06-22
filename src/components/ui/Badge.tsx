import React from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline';
    size?: 'sm' | 'md';
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
    ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
        const variants = {
            primary: 'bg-primary-100 text-primary-700 border-primary-200',
            secondary: 'bg-slate-100 text-slate-700 border-slate-200',
            success: 'bg-green-100 text-green-700 border-green-200',
            warning: 'bg-yellow-100 text-yellow-700 border-yellow-200',
            danger: 'bg-red-100 text-red-700 border-red-200',
            outline: 'bg-transparent border-slate-200 text-slate-600',
        };

        const sizes = {
            sm: 'text-xs px-2 py-0.5',
            md: 'text-sm px-2.5 py-0.5',
        };

        return (
            <span
                ref={ref}
                className={cn(
                    'inline-flex items-center rounded-full font-medium border',
                    variants[variant],
                    sizes[size],
                    className
                )}
                {...props}
            >
                {children}
            </span>
        );
    }
);

Badge.displayName = 'Badge';
