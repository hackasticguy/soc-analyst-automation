import React, { useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { User, ShieldCheck, Mail, Building, Upload, Trash2, Camera } from 'lucide-react';
import { profileService } from '../services/profileService';

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { addToast } = useNotification();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.full_name || 'SOC Analyst')}&background=0D8ABC&color=fff`;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      addToast('ERROR', 'File Too Large', 'Maximum allowed avatar size is 5MB.');
      return;
    }

    // Validate type
    if (!file.type.startsWith('image/')) {
      addToast('ERROR', 'Invalid Format', 'Only image files (JPG, PNG, WEBP) are allowed.');
      return;
    }

    try {
      setIsUploading(true);
      const updatedUser = await profileService.uploadAvatar(file);
      updateUser(updatedUser);
      addToast('SUCCESS', 'Avatar Updated', 'Your profile picture has been updated successfully.');
    } catch (err: any) {
      addToast('ERROR', 'Upload Failed', err.message || 'Could not upload avatar.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      setIsUploading(true);
      const updatedUser = await profileService.deleteAvatar();
      updateUser(updatedUser);
      addToast('SUCCESS', 'Avatar Removed', 'Your profile picture has been removed.');
    } catch (err: any) {
      addToast('ERROR', 'Removal Failed', 'Could not remove avatar.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-medium text-slate-900 flex items-center gap-2">
          <User className="w-5 h-5 text-slate-500" />
          Profile
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Verified security credentials and active session token properties
        </p>
      </div>

      <div className="p-6 rounded-lg bg-white border border-slate-200 shadow-sm space-y-8 max-w-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <div className="relative group">
            <img
              src={user?.avatar_url || fallbackAvatar}
              alt="Avatar"
              className="w-24 h-24 rounded-full object-cover ring-4 ring-slate-50"
            />
            <div className="absolute inset-0 bg-slate-900/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="p-2 text-white hover:text-blue-200 transition-colors"
                title="Upload Photo"
              >
                <Camera className="w-5 h-5" />
              </button>
              {user?.avatar_url && (
                <button
                  onClick={handleRemoveAvatar}
                  disabled={isUploading}
                  className="p-2 text-white hover:text-rose-300 transition-colors"
                  title="Remove Photo"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
            {isUploading && (
              <div className="absolute inset-0 bg-white/80 rounded-full flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          <div>
            <h3 className="text-xl font-medium text-slate-900">{user?.full_name}</h3>
            <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              {user?.email}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-700">
                {user?.role}
              </span>
              <span className={ `inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider ${user?.is_active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-50 text-slate-500'}` }>
                {user?.is_active ? 'ACTIVE' : 'INACTIVE'}
              </span>
            </div>
          </div>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/jpeg,image/png,image/webp,image/jpg"
          className="hidden"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-md bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block flex items-center gap-1.5">
              <Building className="w-3 h-3" /> Department
            </span>
            <span className="font-medium text-slate-900 block">{user?.department || 'SOC Operations'}</span>
          </div>
          <div className="p-4 rounded-md bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3" /> Security Clearance
            </span>
            <span className="font-medium text-emerald-600 block">LEVEL 4 VERIFIED</span>
          </div>
        </div>

        {user?.last_login && (
          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Last Login: {new Date(user.last_login).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
