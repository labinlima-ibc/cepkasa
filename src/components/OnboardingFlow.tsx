import { useState, useEffect } from 'react';
import { Wallet, Briefcase, Zap, ArrowRight, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const ONBOARDING_KEY = 'cepkasa-onboarding-done';

const steps = [
  {
    icon: Wallet,
    title: 'Hos geldin!',
    text: 'CepKasa ile gelir ve giderlerini kolayca takip et.',
    color: 'bg-blue-500',
  },
  {
    icon: Briefcase,
    title: 'Iki bolum var',
    text: 'Is — isletme gelir giderleri | Hayat — kisisel harcamalar',
    color: 'bg-emerald-500',
  },
  {
    icon: Zap,
    title: 'Hizli giris',
    text: 'Tutar yaz, kategori sec, kaydet. Bu kadar!',
    color: 'bg-amber-500',
  },
  {
    icon: ArrowRight,
    title: 'Hazirsin!',
    text: 'Ilk islemini ekleyelim.',
    color: 'bg-blue-500',
  },
];

export default function OnboardingFlow() {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);
  const { setActiveTab } = useApp();

  useEffect(() => {
    if (!localStorage.getItem(ONBOARDING_KEY)) {
      setShow(true);
    }
  }, []);

  const close = () => {
    localStorage.setItem(ONBOARDING_KEY, 'true');
    setShow(false);
  };

  const next = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      close();
      setActiveTab('add');
    }
  };

  if (!show) return null;

  const current = steps[step];
  const Icon = current.icon;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
        <div className="flex justify-end p-3">
          <button onClick={close} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-8 pb-8 text-center">
          <div className={`w-20 h-20 ${current.color} rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg`}>
            <Icon className="w-10 h-10 text-white" />
          </div>

          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
            {current.title}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-8">
            {current.text}
          </p>

          <div className="flex items-center justify-center gap-2 mb-6">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === step ? 'w-8 bg-blue-500' : 'w-1.5 bg-slate-200 dark:bg-slate-600'
                }`}
              />
            ))}
          </div>

          <button
            onClick={next}
            className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/30"
          >
            {step === steps.length - 1 ? 'Baslayalim!' : 'Devam'}
          </button>
        </div>
      </div>
    </div>
  );
}
