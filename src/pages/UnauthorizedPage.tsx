import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldX, ArrowLeft } from 'lucide-react';

export const UnauthorizedPage: React.FC = () => {
  return (
    <div className="min-h-[calc(100vh-5.5rem)] bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-4">
        <ShieldX className="w-16 h-16 text-rose-500 mx-auto" />
        <h1 className="text-2xl font-medium text-slate-900">403 UNAUTHORIZED</h1>
        <p className="text-sm text-slate-500">
          Your analyst clearance tier is insufficient to access this module. Contact the Administrator.
        </p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-md bg-white hover:bg-slate-100 text-white text-sm font-medium transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    </div>
  );
};
