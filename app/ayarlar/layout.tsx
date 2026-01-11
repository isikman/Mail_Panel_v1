'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const settingsTabs = [
  { name: 'Üyelik', href: '/ayarlar/uyelik' },
  { name: 'Mail Ayarları', href: '/ayarlar/mail' },
  { name: 'Ödemeler', href: '/ayarlar/odemeler' },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Ayarlar</h1>
          <p className="mt-1 text-sm text-slate-500">
            Hesabınızı ve platform ayarlarınızı yönetin
          </p>
        </div>

        <div className="mb-6 border-b">
          <nav className="-mb-px flex space-x-8">
            {settingsTabs.map((tab) => {
              const isActive = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    'border-b-2 px-1 py-4 text-sm font-medium',
                    isActive
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                  )}
                >
                  {tab.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {children}
      </div>
    </DashboardLayout>
  );
}
