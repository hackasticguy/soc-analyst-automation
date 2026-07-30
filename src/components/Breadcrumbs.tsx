import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Shield } from 'lucide-react';

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const formatSegment = (segment: string) => {
    return segment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  return (
    <nav className="flex items-center text-sm font-medium text-slate-400 space-x-1">
      <Link to="/" className="flex items-center hover:text-slate-200 transition-colors">
        <span>Overview</span>
      </Link>

      {pathnames.map((value, index) => {
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;

        return (
          <React.Fragment key={to}>
            <ChevronRight className="w-4 h-4 text-slate-600" />
            {isLast ? (
              <span className="text-slate-200">{formatSegment(value)}</span>
            ) : (
              <Link to={to} className="hover:text-slate-200 transition-colors">
                {formatSegment(value)}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
