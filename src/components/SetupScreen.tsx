import { Wallet, AlertTriangle } from 'lucide-react';

export default function SetupScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-500 shadow-lg mb-4">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">CepKasa</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-amber-500 flex-shrink-0" />
            <h2 className="text-lg font-semibold text-slate-800">Kurulum Gerekli</h2>
          </div>

          <p className="text-slate-600 text-sm mb-4">
            CepKasa'yi kullanmak icin Supabase baglantisini yapilandirmaniz gerekiyor.
          </p>

          <div className="space-y-4 text-sm">
            <div className="bg-slate-50 rounded-xl p-4">
              <h3 className="font-semibold text-slate-700 mb-2">1. Supabase Projesi</h3>
              <p className="text-slate-500">
                supabase.com adresinden ucretsiz bir proje olusturun.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4">
              <h3 className="font-semibold text-slate-700 mb-2">2. Ortam Degiskenleri</h3>
              <p className="text-slate-500 mb-2">
                Proje ayarlarindan su bilgileri alin ve <code className="bg-slate-200 px-1.5 py-0.5 rounded text-xs">.env</code> dosyasina ekleyin:
              </p>
              <div className="bg-slate-800 text-green-400 rounded-lg p-3 font-mono text-xs overflow-x-auto">
                <div>VITE_SUPABASE_URL=https://xxx.supabase.co</div>
                <div>VITE_SUPABASE_ANON_KEY=eyJhbG...</div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-4">
              <h3 className="font-semibold text-slate-700 mb-2">3. Veritabani Semasi</h3>
              <p className="text-slate-500">
                Supabase SQL Editor'de gerekli tablolari olusturun. Sema otomatik olarak migration ile kurulur.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
