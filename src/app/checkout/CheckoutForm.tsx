'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  CreditCard,
  QrCode,
  Banknote,
  Sparkles,
  Lock,
  Tag,
  CheckCircle2,
  AlertCircle,
  Truck,
  Loader2,
  X,
  Clock,
  RefreshCw,
  MapPin,
  Navigation,
  ExternalLink,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

// ── Cambodia provinces and their real official districts ─────────────────────
const CAMBODIA_LOCATIONS: Record<string, string[]> = {
  'ភ្នំពេញ': [
    'ចំការមន', 'ដូនពេញ', 'ប្រាំពីរមករា', 'ទួលគោក', 'ដង្កោ',
    'មានជ័យ', 'ឫស្សីកែវ', 'សែនសុខ', 'ពោធិ៍សែនជ័យ', 'ជ្រោយចង្វារ',
    'ព្រែកព្នៅ', 'ច្បារអំពៅ', 'បឹងកេងកង', 'កំបូល',
  ],
  'បន្ទាយមានជ័យ': [
    'មង្គលបូរី', 'ភ្នំស្រុក', 'ព្រះនេត្រព្រះ', 'អូរជ្រៅ',
    'សិរីសោភ័ណ', 'ថ្មពួក', 'ស្វាយចេក', 'ម៉ាឡៃ', 'ប៉ោយប៉ែត',
  ],
  'បាត់ដំបង': [
    'បាណន់', 'ថ្មគោល', 'បាត់ដំបង', 'បវេល', 'ឯកភ្នំ',
    'មោងឫស្សី', 'រតនមណ្ឌល', 'សង្កែ', 'សំឡូត', 'សំពៅលូន',
    'ភ្នំព្រឹក', 'កំរៀង', 'គាស់ក្រឡ', 'រុក្ខគិរី',
  ],
  'កំពង់ចាម': [
    'បាធាយ', 'ចំការលើ', 'ជើងព្រៃ', 'កំពង់ចាម', 'កំពង់សៀម',
    'កងមាស', 'កោះសូទិន', 'ព្រៃឈរ', 'ស្រីសន្ធរ', 'ស្ទឹងត្រង់',
  ],
  'កំពង់ឆ្នាំង': [
    'បរិបូណ៌', 'ជលគិរី', 'កំពង់ឆ្នាំង', 'កំពង់លែង',
    'កំពង់ត្រឡាច', 'រលាប្អៀរ', 'សាមគ្គីមានជ័យ', 'ទឹកផុស',
  ],
  'កំពង់ស្ពឺ': [
    'បរសេដ្ឋ', 'ច្បារមន', 'គងពិសី', 'ឱរ៉ាល់', 'ភ្នំស្រួច',
    'សំរោងទង', 'ថ្ពង', 'ឧដុង្គម៉ែជ័យ', 'សាមគ្គីមុនីជ័យ',
  ],
  'កំពង់ធំ': [
    'បារាយណ៍', 'កំពង់ស្វាយ', 'ស្ទឹងសែន', 'ប្រាសាទបល្ល័ង្គ',
    'ប្រាសាទសំបូរ', 'សណ្ដាន់', 'សន្ទុក', 'ស្ទោង', 'តាំងគោក',
  ],
  'កំពត': [
    'អង្គរជ័យ', 'បន្ទាយមាស', 'ឈូក', 'ជុំគិរី', 'ដងទង់',
    'កំពង់ត្រាច', 'ទឹកឈូ', 'កំពត', 'បូកគោ',
  ],
  'កណ្ដាល': [
    'កណ្ដាលស្ទឹង', 'កៀនស្វាយ', 'ខ្សាច់កណ្ដាល', 'កោះធំ',
    'លើកដែក', 'ល្វាឯម', 'មុខកំពូល', 'អង្គស្នួល', 'ពញាឮ',
    'ស្អាង', 'តាខ្មៅ', 'សំពៅពូន', 'អរិយក្សត្រ',
  ],
  'កែប': [
    'ដំណាក់ចង្អើរ', 'កែប',
  ],
  'កោះកុង': [
    'បុទុមសាគរ', 'គិរីសាគរ', 'កោះកុង', 'ខេមរភូមិន្ទ',
    'មណ្ឌលសីមា', 'ស្រែអំបិល', 'ថ្មបាំង',
  ],
  'ក្រចេះ': [
    'ឆ្លូង', 'ក្រចេះ', 'ព្រែកប្រសព្វ', 'សំបូរ', 'ស្នួល',
    'ចិត្របុរី', 'អូរគ្រៀងសែនជ័យ',
  ],
  'មណ្ឌលគីរី': [
    'កែវសីមា', 'កោះញែក', 'អូររាំង', 'ពេជ្រាដា', 'សែនមនោរម្យ',
  ],
  'ឧត្តរមានជ័យ': [
    'អន្លង់វែង', 'បន្ទាយអំពិល', 'ចុងកាល់', 'សំរោង', 'ត្រពាំងប្រាសាទ',
  ],
  'បៃលិន': [
    'ប៉ៃលិន', 'សាលាក្រៅ',
  ],
  'ព្រះវិហារ': [
    'ជ័យសែន', 'ឆែប', 'ជាំក្សាន្ត', 'គូលែន', 'រវៀង',
    'សង្គមថ្មី', 'ត្បែងមានជ័យ', 'ព្រះវិហារ',
  ],
  'ពោធិ៍សាត់': [
    'បាកាន', 'កណ្ដៀង', 'ក្រគរ', 'ភ្នំក្រវ៉ាញ', 'ពោធិ៍សាត់',
    'វាលវែង', 'តាលោសែនជ័យ',
  ],
  'ព្រៃវែង': [
    'បាភ្នំ', 'កំចាយមារ', 'កំពង់ត្របែក', 'កញ្ជ្រៀច', 'មេសាង',
    'ពាមជរ', 'ពាមរក៍', 'ពារាំង', 'ព្រះស្ដេច', 'ព្រៃវែង',
    'ពោធិ៍រៀង', 'ស៊ីធរកណ្ដាល', 'ស្វាយអន្ទរ',
  ],
  'រតនគីរី': [
    'អណ្ដូងមាស', 'បានលុង', 'បរកែវ', 'កូនមុំ', 'លំផាត់',
    'អូរជុំ', 'អូរយ៉ាដាវ', 'តាវែង', 'វើនសៃ',
  ],
  'សៀមរាប': [
    'អង្គរជុំ', 'អង្គរធំ', 'បន្ទាយស្រី', 'ជីក្រែង', 'ក្រឡាញ់',
    'ពួក', 'ប្រាសាទបាគង', 'សៀមរាប', 'សូទ្រនិគម', 'ស្រីស្នំ',
    'ស្វាយលើ', 'វ៉ារិន', 'រុនតាឯកតេជោសែន',
  ],
  'ព្រះសីហនុ': [
    'ព្រះសីហនុ', 'ព្រៃនប់', 'ស្ទឹងហាវ', 'កំពង់សីលា',
    'កោះរ៉ុង', 'កំពង់សោម',
  ],
  'ស្ទឹងត្រែង': [
    'សេសាន', 'សៀមបូក', 'សៀមប៉ាង', 'ស្ទឹងត្រែង',
    'ថាឡាបរិវ៉ាត់', 'បុរីអូរស្វាយសែនជ័យ',
  ],
  'ស្វាយរៀង': [
    'ចន្ទ្រា', 'កំពង់រោទិ៍', 'រំដួល', 'រមាសហែក',
    'ស្វាយជ្រំ', 'ស្វាយរៀង', 'ស្វាយទាប', 'បាវិត',
  ],
  'តាកែវ': [
    'អង្គរបូរី', 'បាទី', 'បូរីជលសារ', 'គិរីវង់', 'កោះអណ្ដែត',
    'ព្រៃកប្បាស', 'សំរោង', 'ដូនកែវ', 'ត្រាំកក់', 'ទ្រាំង',
  ],
  'ត្បូងឃ្មុំ': [
    'តំបែរ', 'ក្រូចឆ្មារ', 'មេមត់', 'អូររាំងឪ',
    'ពញាក្រែក', 'សួង', 'ត្បូងឃ្មុំ',
  ],
};

interface CartItem {
  id: string;
  quantity: number;
  product: {
    name: string;
    price: number;
    image: string;
  };
}

interface CheckoutFormProps {
  userName: string;
  userEmail: string;
  cartItems: CartItem[];
  subtotal: number;
}

type PaymentMethod = 'bakong' | 'aba' | 'cod';

interface QRModalState {
  open: boolean;
  orderId: string;
  qrImage: string;
  amount: number;
  merchantName: string;
  expiresAt: number;
}

const POLL_INTERVAL_MS = 3000;

export default function CheckoutForm({
  userName,
  userEmail,
  cartItems,
  subtotal,
}: CheckoutFormProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bakong');
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ── Cambodia location state ────────────────────────────────────────────────
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const districts = selectedProvince ? (CAMBODIA_LOCATIONS[selectedProvince] ?? []) : [];

  // ── Map / geolocation state ────────────────────────────────────────────────
  const [mapCoords, setMapCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  // Default map center: Cambodia center
  const mapCenter = mapCoords
    ? `${mapCoords.lat},${mapCoords.lng}`
    : '12.5657,104.9910';
  const mapZoom = mapCoords ? 16 : 7;

  const mapEmbedSrc = `https://maps.google.com/maps?q=${mapCenter}&z=${mapZoom}&output=embed`;
  const mapsLink = mapCoords
    ? `https://www.google.com/maps?q=${mapCoords.lat},${mapCoords.lng}`
    : `https://www.google.com/maps/place/Cambodia`;

  const handlePinLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('error');
      return;
    }
    setGeoStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMapCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus('done');
      },
      () => setGeoStatus('error'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // ── Bakong QR modal state ──────────────────────────────────────────────────
  const [qr, setQr] = useState<QRModalState | null>(null);
  const [pollStatus, setPollStatus] = useState<'polling' | 'paid' | 'expired' | 'error'>('polling');
  const [pollMessage, setPollMessage] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Promo calculations
  let discount = 0;
  let shipping = subtotal > 0 ? 0 : 9.99;

  if (appliedPromo === 'WELCOME10') {
    discount = subtotal * 0.1;
  } else if (appliedPromo === 'SAVE20' && subtotal >= 100) {
    discount = 20;
  } else if (appliedPromo === 'FREESHIP') {
    shipping = 0;
  }

  const grandTotal = Math.max(0, subtotal - discount + shipping);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError('');
    const code = promoCodeInput.trim().toUpperCase();

    if (code === 'WELCOME10') {
      setAppliedPromo('WELCOME10');
      setPromoCodeInput('');
    } else if (code === 'FREESHIP') {
      setAppliedPromo('FREESHIP');
      setPromoCodeInput('');
    } else if (code === 'SAVE20') {
      if (subtotal < 100) {
        setPromoError('SAVE20 requires a minimum order of $100');
        return;
      }
      setAppliedPromo('SAVE20');
      setPromoCodeInput('');
    } else {
      setPromoError('Invalid coupon code. Try "WELCOME10" or "FREESHIP"');
    }
  };

  // ── Cleanup timers on unmount ──────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  // ── Stop polling ────────────────────────────────────────────────────────────
  const stopTimers = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    pollRef.current = null;
    countdownRef.current = null;
  }, []);

  // ── Close QR modal ─────────────────────────────────────────────────────────
  const closeQrModal = useCallback(() => {
    stopTimers();
    setQr(null);
    setPollStatus('polling');
    setPollMessage('');
    setLoading(false);
  }, [stopTimers]);

  // ── Poll Bakong status ────────────────────────────────────────────────────
  const startPolling = useCallback(
    (orderId: string) => {
      stopTimers();
      setPollStatus('polling');

      pollRef.current = setInterval(async () => {
        try {
          const res = await fetch(`/api/checkout/bakong/status?orderId=${orderId}`, {
            cache: 'no-store',
          });
          const data = await res.json();

          if (data.status === 'paid') {
            stopTimers();
            setPollStatus('paid');
          } else if (data.status === 'expired') {
            stopTimers();
            setPollStatus('expired');
            setPollMessage('QR code has expired. Please generate a new one.');
          } else if (data.status === 'cancelled') {
            stopTimers();
            setPollStatus('expired');
            setPollMessage('Order was cancelled.');
          }
        } catch {
          // transient network error — keep polling, don't fail hard
        }
      }, POLL_INTERVAL_MS);
    },
    [stopTimers]
  );

  // ── Countdown ───────────────────────────────────────────────────────────────
  const startCountdown = useCallback(
    (expiresAt: number) => {
      if (countdownRef.current) clearInterval(countdownRef.current);

      const tick = () => {
        const left = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
        setSecondsLeft(left);
        if (left === 0) {
          if (countdownRef.current) clearInterval(countdownRef.current);
        }
      };
      tick();
      countdownRef.current = setInterval(tick, 1000);
    },
    []
  );

  // ── Redirect on paid ────────────────────────────────────────────────────────
  useEffect(() => {
    if (pollStatus === 'paid' && qr) {
      const t = setTimeout(() => {
        router.push(`/payment/return?tran_id=${qr.orderId}`);
      }, 1500);
      return () => clearTimeout(t);
    }
  }, [pollStatus, qr, router]);

  // ── Handle place order ──────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const form = e.currentTarget;
    const fd = new FormData(form);

    // ── COD: legacy server-action flow ──────────────────────────────────────
    if (paymentMethod === 'cod') {
      setLoading(true);
      try {
        const { placeOrder } = await import('@/actions/orders');
        fd.set('paymentMethod', 'Cash on Delivery (COD)');
        fd.set('promoCode', appliedPromo ?? '');
        await placeOrder(fd);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
        setLoading(false);
      }
      return;
    }

    // ── Bakong KHQR: create order + QR, then poll ────────────────────────────
    if (paymentMethod === 'bakong') {
      setLoading(true);
      try {
        const res = await fetch('/api/checkout/bakong/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            address: fd.get('address'),
            city: fd.get('city'),
            zip: fd.get('zip'),
            country: fd.get('country'),
            notes: mapCoords
              ? `${fd.get('notes') ?? ''} [GPS: ${mapCoords.lat.toFixed(6)},${mapCoords.lng.toFixed(6)}]`.trim()
              : fd.get('notes'),
            promoCode: appliedPromo ?? '',
          }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error ?? 'Could not create the payment');
        }

        setQr({
          open: true,
          orderId: data.orderId,
          qrImage: data.qrImage,
          amount: data.amount,
          merchantName: data.merchantName,
          expiresAt: data.expiresAt,
        });
        startCountdown(data.expiresAt);
        startPolling(data.orderId);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
        setLoading(false);
      }
      return;
    }

    // ── ABA PayWay: signed redirect to ABA hosted checkout ───────────────────
    setLoading(true);
    try {
      const res = await fetch('/api/checkout/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: fd.get('address'),
          city: fd.get('city'),
          zip: fd.get('zip'),
          country: fd.get('country'),
          notes: mapCoords
            ? `${fd.get('notes') ?? ''} [GPS: ${mapCoords.lat.toFixed(6)},${mapCoords.lng.toFixed(6)}]`.trim()
            : fd.get('notes'),
          promoCode: appliedPromo ?? '',
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error ?? 'Payment initialisation failed');
      }

      const abaForm = document.createElement('form');
      abaForm.method = 'POST';
      abaForm.action = data.abaEndpoint;
      abaForm.style.display = 'none';

      Object.entries(data.fields as Record<string, string>).forEach(([key, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = value;
        abaForm.appendChild(input);
      });

      document.body.appendChild(abaForm);
      abaForm.submit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setLoading(false);
    }
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Checkout Forms Column (7 cols) */}
      <div className="lg:col-span-7 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Shipping Address */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-blue-600" />
              {t('checkout.deliveryTitle')}
            </h2>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    {t('checkout.fullName')}
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    defaultValue={userName}
                    required
                    placeholder="ឧ. សុខ ដារ៉ា"
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    {t('checkout.emailAddress')}
                  </label>
                  <input
                    type="email"
                    name="email"
                    defaultValue={userEmail}
                    required
                    readOnly
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm bg-gray-50 text-gray-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  {t('checkout.streetAddress')}
                </label>
                <input
                  name="address"
                  type="text"
                  required
                  placeholder="ឧ. ផ្លូវ ២០០៤, សង្កាត់ ..."
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Province + District dropdowns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    {t('checkout.province')}
                  </label>
                  <select
                    name="city"
                    required
                    value={selectedProvince}
                    onChange={e => {
                      setSelectedProvince(e.target.value);
                      setSelectedDistrict('');
                    }}
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">{t('checkout.selectProvince')}</option>
                    {Object.keys(CAMBODIA_LOCATIONS).map(province => (
                      <option key={province} value={province}>{province}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    {t('checkout.district')}
                  </label>
                  <select
                    name="zip"
                    required
                    value={selectedDistrict}
                    onChange={e => setSelectedDistrict(e.target.value)}
                    disabled={!selectedProvince}
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-50 disabled:text-gray-400"
                  >
                    <option value="">{t('checkout.selectDistrict')}</option>
                    {districts.map(district => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Hidden country field always set to Cambodia */}
              <input type="hidden" name="country" value="Cambodia" />

              {/* ── Google Maps location picker ───────────────────────── */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 overflow-hidden">
                {/* Header row */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-blue-100">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-gray-900">{t('checkout.mapTitle')}</p>
                      <p className="text-[11px] text-gray-500">{t('checkout.mapDesc')}</p>
                    </div>
                  </div>
                  <a
                    href={mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[11px] text-blue-600 hover:text-blue-800 font-semibold shrink-0"
                  >
                    <ExternalLink className="w-3 h-3" />
                    {t('checkout.openInMaps')}
                  </a>
                </div>

                {/* Map iframe */}
                <div className="relative w-full h-52">
                  <iframe
                    key={mapCenter}
                    src={mapEmbedSrc}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Delivery location map"
                  />
                </div>

                {/* Pin button + status */}
                <div className="px-4 py-3 flex items-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={handlePinLocation}
                    disabled={geoStatus === 'loading'}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors"
                  >
                    {geoStatus === 'loading' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Navigation className="w-3.5 h-3.5" />
                    )}
                    {geoStatus === 'loading' ? t('checkout.locating') : t('checkout.pinMyLocation')}
                  </button>

                  {geoStatus === 'done' && mapCoords && (
                    <span className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t('checkout.locationSet')}
                      <span className="font-mono text-[10px] text-emerald-600 ml-1">
                        {mapCoords.lat.toFixed(5)}, {mapCoords.lng.toFixed(5)}
                      </span>
                    </span>
                  )}

                  {geoStatus === 'error' && (
                    <span className="flex items-center gap-1.5 text-xs text-red-600 font-semibold">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {t('checkout.locationError')}
                    </span>
                  )}
                </div>

                {geoStatus === 'idle' && (
                  <p className="px-4 pb-3 text-[11px] text-gray-400">{t('checkout.mapHint')}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  {t('checkout.deliveryNotes')}
                </label>
                <input
                  name="notes"
                  type="text"
                  placeholder={t('checkout.deliveryNotesPlaceholder')}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Payment Method */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-600" />
                2. Payment Method
              </span>
              <span className="text-xs text-gray-400 flex items-center gap-1 font-normal">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                256-bit SSL Secure
              </span>
            </h2>

            {/* Selector Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              {[
                {
                  id: 'bakong',
                  label: 'Bakong KHQR',
                  sublabel: 'Scan & pay with any bank app',
                  icon: <QrCode className="w-5 h-5" />,
                },
                {
                  id: 'aba',
                  label: 'ABA PayWay',
                  sublabel: 'Cards, ABA PAY, Alipay',
                  icon: <CreditCard className="w-5 h-5" />,
                },
                {
                  id: 'cod',
                  label: 'Cash on Delivery',
                  sublabel: 'Pay on arrival',
                  icon: <Banknote className="w-5 h-5" />,
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id as PaymentMethod)}
                  className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${
                    paymentMethod === m.id
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-600'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className={paymentMethod === m.id ? 'text-blue-600' : 'text-gray-400'}>
                    {m.icon}
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{m.label}</span>
                    <span className="block text-xs text-gray-500 mt-0.5">{m.sublabel}</span>
                  </span>
                </button>
              ))}
            </div>

            {/* Payment Details Container */}
            {paymentMethod === 'bakong' && (
              <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                    <QrCode className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">Bakong KHQR</p>
                    <p className="text-xs text-gray-500">National Bank of Cambodia</p>
                  </div>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  After placing the order, a KHQR code will appear. Scan it with any
                  Cambodian banking app (ABA, ACLEDA, Canadia, Wing, Bakong...) and pay.
                  The order confirms automatically once payment is detected.
                </p>
                <div className="flex items-start gap-2 bg-white/60 rounded-lg p-2.5 text-xs text-gray-600 border border-indigo-100">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>
                    Payment goes straight to the merchant&apos;s Bakong account. The QR is
                    valid for 15 minutes and tied to this order only.
                  </span>
                </div>
              </div>
            )}

            {paymentMethod === 'aba' && (
              <div className="bg-gradient-to-br from-red-50 to-orange-50 border border-red-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">ABA PayWay</p>
                    <p className="text-xs text-gray-500">Powered by ABA Bank Cambodia</p>
                  </div>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  You will be securely redirected to ABA PayWay&apos;s hosted checkout page
                  where you can pay with:
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Visa', 'Mastercard', 'ABA PAY', 'KHQR', 'Alipay', 'WeChat Pay'].map(
                    (method) => (
                      <span
                        key={method}
                        className="text-[11px] font-semibold bg-white/80 px-2.5 py-1 rounded-lg border border-red-200 text-red-700"
                      >
                        {method}
                      </span>
                    )
                  )}
                </div>
                <div className="flex items-start gap-2 bg-white/60 rounded-lg p-2.5 text-xs text-gray-600 border border-red-100">
                  <ShieldCheck className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>
                    Your payment is processed securely by ABA Bank. We never see your card
                    details.
                  </span>
                </div>
              </div>
            )}

            {paymentMethod === 'cod' && (
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                  <Banknote className="w-5 h-5 text-emerald-600" />
                  Cash on Delivery (COD)
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Pay directly in cash to the delivery driver when your package arrives. No
                  advance payment required.
                </p>
                <div className="text-[11px] text-emerald-700 bg-white/80 p-2.5 rounded-lg border border-emerald-100 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Please prepare <strong>${grandTotal.toFixed(2)}</strong> in cash for the
                    courier.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Error banner */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Place Order CTA Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 px-6 rounded-2xl font-extrabold text-base transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 active:scale-[.98] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Creating your order...
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                {paymentMethod === 'bakong'
                  ? `Scan KHQR to Pay • $${grandTotal.toFixed(2)}`
                  : paymentMethod === 'aba'
                  ? `Pay with ABA PayWay • $${grandTotal.toFixed(2)}`
                  : `Place Order • $${grandTotal.toFixed(2)}`}
              </>
            )}
          </button>
        </form>
      </div>

      {/* Order Summary Column (5 cols) */}
      <div className="lg:col-span-5">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm sticky top-24 space-y-6">
          <h2 className="text-lg font-bold text-gray-900 flex items-center justify-between">
            <span>Order Summary</span>
            <span className="text-xs text-gray-500 font-normal">
              {cartItems.reduce((s, i) => s + i.quantity, 0)} item(s)
            </span>
          </h2>

          {/* Cart Items List */}
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1 divide-y divide-gray-100">
            {cartItems.map((item) => (
              <div key={item.id} className="pt-3 first:pt-0 flex items-center gap-3">
                <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden shrink-0 border border-gray-100">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {item.product.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    Qty: {item.quantity} × ${item.product.price.toFixed(2)}
                  </p>
                </div>
                <span className="text-sm font-bold text-gray-900 shrink-0">
                  ${(item.product.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Coupon / Promo Input */}
          <div className="border-t border-gray-100 pt-4">
            <form onSubmit={handleApplyPromo} className="space-y-2">
              <label className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-blue-600" />
                Promo / Coupon Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value)}
                  placeholder="e.g. WELCOME10"
                  className="flex-1 bg-gray-50 uppercase text-xs border border-gray-300 rounded-xl px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shrink-0"
                >
                  Apply
                </button>
              </div>

              {promoError && (
                <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {promoError}
                </p>
              )}

              {appliedPromo && (
                <div className="flex items-center justify-between text-xs bg-green-50 text-green-700 border border-green-200 px-3 py-2 rounded-xl">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-green-600" />
                    Coupon &ldquo;{appliedPromo}&rdquo; active!
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppliedPromo(null)}
                    className="text-gray-400 hover:text-red-500 text-xs font-bold ml-2"
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Price Breakdown */}
          <div className="border-t border-gray-100 pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span className="font-semibold text-gray-900">${subtotal.toFixed(2)}</span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-green-600 font-semibold">
                <span>Discount ({appliedPromo})</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span
                className={
                  shipping === 0 ? 'text-green-600 font-semibold' : 'font-semibold text-gray-900'
                }
              >
                {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
              </span>
            </div>

            <div className="border-t border-gray-200 pt-3 flex justify-between items-baseline">
              <span className="text-base font-bold text-gray-900">Total</span>
              <span className="text-2xl font-black text-blue-600">
                ${grandTotal.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Trust Guarantees */}
          <div className="bg-gray-50 rounded-xl p-3.5 text-xs text-gray-500 space-y-1.5 border border-gray-100">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>30-Day Money-Back Guarantee</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Tracked delivery with SMS & Email updates</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bakong KHQR Payment Modal ───────────────────────────────────────── */}
      {qr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={pollStatus !== 'polling' ? closeQrModal : undefined}
          />

          {/* Dialog */}
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <QrCode className="w-5 h-5 text-white" />
                <div>
                  <p className="text-white font-bold text-sm leading-tight">
                    Bakong KHQR Payment
                  </p>
                  <p className="text-indigo-100 text-[11px]">
                    {qr.merchantName}
                  </p>
                </div>
              </div>
              {pollStatus === 'polling' ? (
                <div className="flex items-center gap-1.5 bg-white/15 rounded-lg px-2.5 py-1.5">
                  <Clock className="w-3.5 h-3.5 text-white" />
                  <span className="text-white font-mono font-bold text-sm">
                    {mm}:{ss}
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={closeQrModal}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="p-6 space-y-4">
              {pollStatus === 'polling' && (
                <>
                  {/* Amount */}
                  <div className="text-center">
                    <p className="text-xs text-gray-500 font-medium">Amount to pay</p>
                    <p className="text-4xl font-black text-gray-900 mt-1">
                      ${qr.amount.toFixed(2)}
                      <span className="text-sm font-bold text-gray-400 ml-1">USD</span>
                    </p>
                  </div>

                  {/* QR image */}
                  <div className="mx-auto w-56 h-56 bg-white p-3 rounded-2xl border-2 border-indigo-100 shadow-inner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qr.qrImage}
                      alt="Bakong KHQR payment code"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <p className="text-center text-xs text-gray-500 leading-relaxed">
                    Open any banking app (ABA, ACLEDA, Canadia, Wing...) and scan this
                    code to pay.
                  </p>

                  {/* Polling indicator */}
                  <div className="flex items-center justify-center gap-2 text-xs text-indigo-600 bg-indigo-50 rounded-xl py-2.5 border border-indigo-100">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="font-semibold">Waiting for payment...</span>
                  </div>
                </>
              )}

              {pollStatus === 'paid' && (
                <div className="text-center space-y-4 py-4">
                  <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-xl font-black text-gray-900">Payment Received!</p>
                    <p className="text-sm text-gray-500 mt-1">
                      ${qr.amount.toFixed(2)} paid successfully. Redirecting to your
                      order...
                    </p>
                  </div>
                </div>
              )}

              {pollStatus === 'expired' && (
                <div className="text-center space-y-4 py-4">
                  <div className="w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center mx-auto">
                    <Clock className="w-10 h-10 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-xl font-black text-gray-900">QR Expired</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {pollMessage || 'This QR code is no longer valid.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      closeQrModal();
                      router.refresh();
                    }}
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-6 py-3 rounded-xl transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Back to Checkout
                  </button>
                </div>
              )}

              {/* Order id footer */}
              <p className="text-center text-[10px] text-gray-300 font-mono">
                Order: {qr.orderId}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
