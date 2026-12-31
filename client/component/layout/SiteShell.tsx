'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Header from '@/component/Header';

export default function SiteShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboardRoute = pathname.startsWith('/dashboard');

  if (isDashboardRoute) {
    return (
      <div className="min-h-screen flex flex-col w-full overflow-x-hidden">
        {children}
      </div>
    );
  }

  return (
    <>
      <Header />
      <div className="pt-24 flex-1 flex flex-col w-full overflow-x-hidden print:block print:min-h-0 print:h-auto print:p-0 print:m-0 print:bg-white">
        {children}
      </div>
    </>
  );
}
