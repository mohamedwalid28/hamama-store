import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  const dims = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-20 w-20' : 'h-12 w-12';
  return (
    <Link to="/" className={`inline-flex items-center gap-3 group ${className}`}>
      <img
        src="/logo.png"
        alt="حمامة - Hamama"
        className={`${dims} object-contain transition-transform duration-300 group-hover:scale-105`}
      />
    </Link>
  );
}
