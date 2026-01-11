'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, LogOut, CreditCard } from 'lucide-react';
import { authService, organizationService } from '@/lib/data-service';
import { useState, useEffect } from 'react';
import { Organization, User as UserType } from '@/lib/types';

export function TopBar() {
  const router = useRouter();
  const [user, setUser] = useState<UserType | null>(null);
  const [org, setOrg] = useState<Organization | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setUser(await authService.getCurrentUser());
      setOrg(await organizationService.getCurrentOrganization());
    };
    loadData();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    authService.logout();
    window.location.href = '/login';
  };

  if (!user || !org) return null;

  return (
    <div className="flex h-16 items-center justify-between border-b bg-white px-6">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-slate-900">{org.name}</h2>
        <Badge variant="outline" className="capitalize">
          {org.plan}
        </Badge>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 rounded-lg border bg-slate-50 px-4 py-2">
          <div className="text-right">
            <div className="text-xs text-slate-500">LinkedIn Kredi</div>
            <div className="text-sm font-semibold text-slate-900">
              {org.linkedinCredits.toLocaleString()}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-300" />
          <div className="text-right">
            <div className="text-xs text-slate-500">Mail Kredi</div>
            <div className="text-sm font-semibold text-slate-900">
              {org.mailCredits.toLocaleString()}
            </div>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-10 w-10 rounded-full p-0">
              <Avatar>
                <AvatarFallback className="bg-blue-600 text-white">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{user.name}</span>
                <span className="text-xs text-slate-500">{user.email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/ayarlar/uyelik')}>
              <User className="mr-2 h-4 w-4" />
              <span>Profil</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push('/ayarlar/uyelik')}>
              <CreditCard className="mr-2 h-4 w-4" />
              <span>Üyelik</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-600">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Çıkış Yap</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
