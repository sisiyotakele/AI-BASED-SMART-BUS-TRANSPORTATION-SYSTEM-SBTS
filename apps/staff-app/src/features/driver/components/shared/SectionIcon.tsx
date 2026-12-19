// src/features/driver/components/shared/SectionIcon.tsx

import React from 'react';

interface SectionIconProps {
  children: React.ReactNode;
}

export const SectionIcon: React.FC<SectionIconProps> = ({ children }) => {
  return (
    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#0AA8E8]/20 to-[#0A2259]/20 flex items-center justify-center text-[#0A2259] dark:text-[#0AA8E8] shrink-0">
      {children}
    </div>
  );
};