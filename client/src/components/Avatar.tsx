import React from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  isOnline?: boolean;
}

export default function Avatar({ src, name, size = 'md', isOnline = false }: AvatarProps) {
  const sizeClasses = {
    sm: 'w-10 h-10 text-sm',
    md: 'w-12 h-12 text-base',
    lg: 'w-16 h-16 text-xl',
  };

  const getInitials = (n: string) => {
    return n ? n.slice(0, 2).toUpperCase() : 'WA';
  };

  return (
    <div className="relative shrink-0 select-none">
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizeClasses[size]} rounded-full object-cover border border-[#e9edef] dark:border-[#222e35]`}
          referrerPolicy="no-referrer"
        />
      ) : (
        <div
          className={`${sizeClasses[size]} rounded-full bg-[#00a884] text-white flex items-center justify-center font-bold uppercase border border-[#e9edef] dark:border-[#222e35]`}
        >
          {getInitials(name)}
        </div>
      )}
      {isOnline && (
        <span className="absolute bottom-0.5 right-0.5 block h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#111b21]" />
      )}
    </div>
  );
}
