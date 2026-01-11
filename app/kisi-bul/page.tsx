'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { leadService, organizationService } from '@/lib/data-service';
import { Organization } from '@/lib/types';
import { toast } from 'sonner';
import { Search, Sparkles } from 'lucide-react';

export default function LeadSearchPage() {
  const router = useRouter();
  const [filters, setFilters] = useState({
    sector: '',
    city: '',
    role: '',
    companySize: '',
    tenure: '',
    limit: 50,
  });
  const [isSearching, setIsSearching] = useState(false);
  const [organization, setOrganization] = useState<Organization | null>(null);

  useEffect(() => {
    const loadOrganization = async () => {
      const org = await organizationService.getCurrentOrganization();
      setOrganization(org);
    };
    loadOrganization();
  }, []);

  const handleSearch = async () => {
    setIsSearching(true);

    const limit = filters.limit;
    const creditCost = Math.ceil(limit / 10);

    await organizationService.decreaseCredits(creditCost, 0);

    setTimeout(async () => {
      const results = await leadService.search(filters);
      setIsSearching(false);
      toast.success(`${results.length} kişi bulundu! ${creditCost} LinkedIn kredi kullanıldı.`);
      router.push('/kisi-bul/sonuclar');
    }, 1500);
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        <PageHeader
          title="Kişi Bul"
          description="LinkedIn ve e-posta keşfi ile potansiyel müşteriler bulun"
        />

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Arama Filtreleri</CardTitle>
                <CardDescription>
                  Hedef kitlenizi belirlemek için filtreleri kullanın
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="sector">Sektör</Label>
                    <Select
                      value={filters.sector}
                      onValueChange={(value) => setFilters({ ...filters, sector: value })}
                    >
                      <SelectTrigger id="sector">
                        <SelectValue placeholder="Sektör seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="technology">Teknoloji</SelectItem>
                        <SelectItem value="finance">Finans</SelectItem>
                        <SelectItem value="healthcare">Sağlık</SelectItem>
                        <SelectItem value="retail">Perakende</SelectItem>
                        <SelectItem value="manufacturing">İmalat</SelectItem>
                        <SelectItem value="education">Eğitim</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city">Şehir</Label>
                    <Select
                      value={filters.city}
                      onValueChange={(value) => setFilters({ ...filters, city: value })}
                    >
                      <SelectTrigger id="city">
                        <SelectValue placeholder="Şehir seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="istanbul">İstanbul</SelectItem>
                        <SelectItem value="ankara">Ankara</SelectItem>
                        <SelectItem value="izmir">İzmir</SelectItem>
                        <SelectItem value="bursa">Bursa</SelectItem>
                        <SelectItem value="antalya">Antalya</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Pozisyon / Ünvan</Label>
                    <Select
                      value={filters.role}
                      onValueChange={(value) => setFilters({ ...filters, role: value })}
                    >
                      <SelectTrigger id="role">
                        <SelectValue placeholder="Pozisyon seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ceo">CEO / Founder</SelectItem>
                        <SelectItem value="cto">CTO</SelectItem>
                        <SelectItem value="marketing">Marketing Director</SelectItem>
                        <SelectItem value="sales">Sales Manager</SelectItem>
                        <SelectItem value="hr">HR Manager</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="companySize">Şirket Büyüklüğü</Label>
                    <Select
                      value={filters.companySize}
                      onValueChange={(value) => setFilters({ ...filters, companySize: value })}
                    >
                      <SelectTrigger id="companySize">
                        <SelectValue placeholder="Büyüklük seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1-10">1-10 çalışan</SelectItem>
                        <SelectItem value="11-50">11-50 çalışan</SelectItem>
                        <SelectItem value="51-200">51-200 çalışan</SelectItem>
                        <SelectItem value="201-500">201-500 çalışan</SelectItem>
                        <SelectItem value="501+">501+ çalışan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tenure">Görev Süresi</Label>
                    <Select
                      value={filters.tenure}
                      onValueChange={(value) => setFilters({ ...filters, tenure: value })}
                    >
                      <SelectTrigger id="tenure">
                        <SelectValue placeholder="Süre seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0-1">0-1 yıl</SelectItem>
                        <SelectItem value="1-3">1-3 yıl</SelectItem>
                        <SelectItem value="3-5">3-5 yıl</SelectItem>
                        <SelectItem value="5+">5+ yıl</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="limit">Sonuç Limiti</Label>
                    <Input
                      id="limit"
                      type="number"
                      min={1}
                      max={10000}
                      value={filters.limit}
                      onChange={(e) =>
                        setFilters({ ...filters, limit: parseInt(e.target.value) || 50 })
                      }
                    />
                    <p className="text-xs text-slate-500">
                      Maksimum 10,000 sonuç
                    </p>
                  </div>
                </div>

                <Button
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="w-full"
                  size="lg"
                >
                  {isSearching ? (
                    <>
                      <Sparkles className="mr-2 h-4 w-4 animate-pulse" />
                      Aranıyor...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-4 w-4" />
                      Ara
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Kredi Kullanımı</CardTitle>
                <CardDescription>
                  Her 10 sonuç için 1 LinkedIn kredi harcanır
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-blue-50 p-4">
                  <div className="text-sm text-blue-900">
                    <p className="font-medium">Bu arama için:</p>
                    <p className="mt-2 text-2xl font-bold">
                      {Math.ceil(filters.limit / 10)} kredi
                    </p>
                    <p className="mt-1 text-xs">
                      {filters.limit} sonuç için
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Mevcut Kredi</span>
                    <span className="font-semibold text-slate-900">
                      {organization?.linkedinCredits.toLocaleString() || '0'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Arama Sonrası</span>
                    <span className="font-semibold text-slate-900">
                      {Math.max(
                        0,
                        (organization?.linkedinCredits || 0) -
                          Math.ceil(filters.limit / 10)
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-4">
              <CardHeader>
                <CardTitle>İpuçları</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li className="flex gap-2">
                    <span className="text-blue-600">•</span>
                    <span>Daha spesifik filtreler daha kaliteli sonuçlar verir</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-600">•</span>
                    <span>Sonuçları doğrudan kişilerinize ekleyebilirsiniz</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-600">•</span>
                    <span>Her arama otomatik olarak e-posta bulur</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
