import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Users, ShieldCheck, UserPlus, UserX } from 'lucide-react';

export const UsersPage: React.FC = () => {
  const { user } = useAuth();

  const users = [
    { id: user?.id || 'usr-1', name: user?.full_name || 'SOC Analyst', email: user?.email || 'analyst@organization.com', role: user?.role || 'LEAD_ANALYST', dept: user?.department || 'SOC Operations', status: user?.is_active ? 'ACTIVE' : 'INACTIVE' },
    { id: 'usr-2', name: 'Sarah Connor', email: 's.connor@sentinelsoc.internal', role: 'TIER2_ANALYST', dept: 'Incident Response Unit', status: 'ACTIVE' },
    { id: 'usr-3', name: 'David Miller', email: 'd.miller@sentinelsoc.internal', role: 'SOC_MANAGER', dept: 'Cyber Governance', status: 'ACTIVE' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-medium text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-500" />
            Access Control
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Role-Based Access Control (RBAC) and clearance levels for security staff
          </p>
        </div>

        <button className="flex items-center space-x-2 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors shadow-sm">
          <UserPlus className="w-4 h-4" />
          <span>Invite Analyst</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="p-4 font-medium">Analyst Name</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 font-medium">Clearance Tier</th>
              <th className="p-4 font-medium">Department</th>
              <th className="p-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="p-4 font-medium text-slate-900">{u.name}</td>
                <td className="p-4 text-slate-500">{u.email}</td>
                <td className="p-4">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800">
                    {u.role}
                  </span>
                </td>
                <td className="p-4 text-slate-600">{u.dept}</td>
                <td className="p-4">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {u.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
