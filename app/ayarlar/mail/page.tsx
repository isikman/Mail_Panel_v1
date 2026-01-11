'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { webhookService } from '@/lib/data-service';
import { WebhookConfig } from '@/lib/types';
import { toast } from 'sonner';
import { Webhook, CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function MailSettingsPage() {
  const [config, setConfig] = useState<WebhookConfig | null>(null);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    const loadConfig = async () => {
      const currentConfig = await webhookService.getConfig();
      setConfig(currentConfig);
      if (currentConfig) {
        setWebhookUrl(currentConfig.webhookUrl);
        setWebhookSecret(currentConfig.webhookSecret || '');
      }
    };
    loadConfig();
  }, []);

  const handleSave = async () => {
    if (!webhookUrl) {
      toast.error('Lütfen webhook URL girin');
      return;
    }

    const newConfig = await webhookService.saveConfig({
      webhookUrl,
      webhookSecret,
      isActive: true,
    });

    setConfig(newConfig);
    toast.success('Webhook ayarları kaydedildi');
  };

  const handleTest = async () => {
    if (!webhookUrl) {
      toast.error('Lütfen önce webhook URL kaydedin');
      return;
    }

    setIsTesting(true);
    const result = await webhookService.testWebhook(webhookUrl);

    const updatedConfig = await webhookService.saveConfig({
      webhookUrl,
      webhookSecret,
      isActive: true,
      lastTestedAt: new Date().toISOString(),
      lastTestStatus: result.success ? 'success' : 'failed',
    });

    setConfig(updatedConfig);
    setIsTesting(false);

    if (result.success) {
      toast.success('Webhook testi başarılı!');
    } else {
      toast.error(`Webhook testi başarısız: ${result.error}`);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Webhook className="h-5 w-5 text-blue-600" />
            <CardTitle>Make.com Webhook Ayarları</CardTitle>
          </div>
          <CardDescription>
            Tüm e-posta gönderimlerini Make.com üzerinden yönetin
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-blue-50 p-4">
            <h4 className="text-sm font-medium text-blue-900">Nasıl Yapılandırılır?</h4>
            <ol className="mt-2 list-inside list-decimal space-y-1 text-sm text-blue-800">
              <li>Make.com hesabınızda yeni bir senaryo oluşturun</li>
              <li>Webhook modülü ekleyin ve URL'yi alın</li>
              <li>Aldığınız webhook URL'yi aşağıdaki alana yapıştırın</li>
              <li>İsteğe bağlı olarak güvenlik için bir secret ekleyin</li>
            </ol>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="webhookUrl">Webhook URL</Label>
              <Input
                id="webhookUrl"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://hook.make.com/your-webhook-id"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="webhookSecret">Webhook Secret (Opsiyonel)</Label>
              <Input
                id="webhookSecret"
                type="password"
                value={webhookSecret}
                onChange={(e) => setWebhookSecret(e.target.value)}
                placeholder="Güvenlik için opsiyonel secret"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={handleSave}>Kaydet</Button>
            <Button
              variant="outline"
              onClick={handleTest}
              disabled={isTesting || !config?.webhookUrl}
            >
              {isTesting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Test Ediliyor...
                </>
              ) : (
                'Bağlantıyı Test Et'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {config && config.lastTestedAt && (
        <Card>
          <CardHeader>
            <CardTitle>Test Durumu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  {config.lastTestStatus === 'success' ? (
                    <>
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-medium text-green-900">Başarılı</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-red-600" />
                      <span className="font-medium text-red-900">Başarısız</span>
                    </>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Son test: {new Date(config.lastTestedAt).toLocaleString('tr-TR')}
                </p>
              </div>
              <Badge variant={config.lastTestStatus === 'success' ? 'default' : 'destructive'}>
                {config.isActive ? 'Aktif' : 'Pasif'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Webhook Payload Örneği</CardTitle>
          <CardDescription>
            Make.com senaryonuz bu formatta veri alacak
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
{`{
  "campaignId": "campaign-123",
  "campaignName": "Q4 Product Launch",
  "subject": "Introducing Our New Platform",
  "recipients": [
    {
      "email": "contact@example.com",
      "firstName": "Ahmet",
      "lastName": "Yılmaz"
    }
  ],
  "content": {
    "type": "html",
    "body": "<h1>Hello!</h1>..."
  },
  "attachments": [],
  "timestamp": "2024-12-08T10:00:00Z"
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
