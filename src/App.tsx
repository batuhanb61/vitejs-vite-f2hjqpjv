import React, { useState, useMemo } from "react";

/* ============================================================================
   INLINE SVG ICONS
   ========================================================================== */

const Flame = (props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
  </svg>
);

const Cog = (props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z"/>
    <path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>
    <path d="M12 2v2"/><path d="M12 20v2"/>
    <path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/>
    <path d="M2 12h2"/><path d="M20 12h2"/>
    <path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>
  </svg>
);

const ArrowDown = (props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>
  </svg>
);

const ArrowLeft = (props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
  </svg>
);

const ArrowRight = (props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
  </svg>
);

const RotateCcw = (props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>
  </svg>
);

const ReceiptText = (props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/>
    <path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/>
  </svg>
);

const CheckCircle2 = (props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
    <path d="m9 12 2 2 4-4"/>
  </svg>
);

/* ============================================================================
   CONFIG & MODULES
   ========================================================================== */

const POLICY_MODULES = {
  fire: {
    id: "fire",
    label: "Yangın Sigortası",
    subLabel: "Fire Insurance",
    icon: Flame,
    referenceValueLabel: "Rayiç Bedel (Piyasa Değeri)",
    referenceValueHint: "Hasar tarihendeki yeniden yapım/piyasa değeri",
    conditionRef: "Yangın Sigortası Genel Şartları (Eksik Sigorta)",
  },
  machinery: {
    id: "machinery",
    label: "Makine Kırılması Sigortası",
    subLabel: "Machinery Breakdown Insurance",
    icon: Cog,
    referenceValueLabel: "İkame Bedeli (Yenileme Değeri)",
    referenceValueHint: "Aynı özellikte yeni makinenin hasar tarihindeki bedeli",
    conditionRef: "Makine Kırılması Sigortası Genel Şartları (Eksik Sigorta)",
  },
};

const DEDUCTIBLE_MODULES = {
  fixedAmount: {
    id: "fixedAmount",
    label: "Sabit Tutar",
    exampleText: "Örn: 10.000 ₺ muafiyet",
    paramLabel: "Muafiyet Tutarı",
    isPercent: false,
    formulaText: "Muafiyet = Sabit Tutar",
    getLabel: (param, currencySymbol) => `Muafiyet (${param} ${currencySymbol})`,
    calculate({ responsibleLoss, param }) {
      const amount = Math.min(Math.max(param, 0), responsibleLoss);
      return { amount, detail: "Sabit muafiyet tutarı düşülür." };
    },
  },
  percentOfSumInsured: {
    id: "percentOfSumInsured",
    label: "Sigorta Bedelinin %'si",
    exampleText: "Örn: Sigorta bedelinin %10'u",
    paramLabel: "Oran (%)",
    isPercent: true,
    formulaText: "Muafiyet = Sigorta Bedeli × Oran",
    getLabel: (param) => `Muafiyet (Sigorta Bedelinin %${param}'ı)`,
    calculate({ responsibleLoss, sumInsured, param }) {
      const raw = (param / 100) * sumInsured;
      const amount = Math.min(Math.max(raw, 0), responsibleLoss);
      return { amount, detail: `Sigorta bedelinin (%${param}) tutarı düşülür.` };
    },
  },
  percentOfLoss: {
    id: "percentOfLoss",
    label: "Hasarın %'si",
    exampleText: "Örn: Hasar tutarının %10'u",
    paramLabel: "Oran (%)",
    isPercent: true,
    formulaText: "Muafiyet = Tespit Edilen Hasar × Oran",
    getLabel: (param) => `Muafiyet (Hasarın %${param}'ı)`,
    calculate({ responsibleLoss, lossN, param }) {
      const raw = (param / 100) * lossN;
      const amount = Math.min(Math.max(raw, 0), responsibleLoss);
      return { amount, detail: `Tespit edilen ham hasar tutarının (%${param}) kadarı muafiyet olarak tenzil edilir.` };
    },
  },
};

const CURRENCIES = {
  TRY: { code: "TRY", symbol: "₺", locale: "tr-TR" },
  USD: { code: "USD", symbol: "$", locale: "en-US" },
  EUR: { code: "EUR", symbol: "€", locale: "de-DE" },
};

function formatMoney(value, currencyCode) {
  const c = CURRENCIES[currencyCode] || CURRENCIES.TRY;
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat(c.locale, {
    style: "currency",
    currency: c.code,
    maximumFractionDigits: 2,
  }).format(value);
}

function toNumber(v) {
  if (!v) return 0;
  const cleaned = String(v).replace(/\s/g, "");
  if (cleaned.includes(",")) {
    const norm = cleaned.replace(/\./g, "").replace(",", ".");
    const n = parseFloat(norm);
    return Number.isFinite(n) ? n : 0;
  }
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

/* ============================================================================
   UI COMPONENTS
   ========================================================================== */

const NAVY = "#0F2438";
const SLATE = "#4A5A6B";
const MIST = "#F4F6F8";
const LINE = "#D9DEE4";
const SEAL = "#B8923F";

function TapeRow({ label, value, highlight }) {
  return (
    <div className="flex items-center justify-between py-1.5 text-sm">
      <span style={{ color: SLATE }}>{label}</span>
      <span style={{ color: highlight ? SEAL : NAVY, fontWeight: highlight ? 700 : 600 }}>{value}</span>
    </div>
  );
}

function TapeArrow({ note }) {
  return (
    <div className="flex flex-col items-center py-1">
      <ArrowDown size={14} color="#B7C1CC" />
      {note && (
        <span className="text-[10px] mt-0.5 font-['Inter'] font-medium text-center" style={{ color: SLATE }}>
          {note}
        </span>
      )}
    </div>
  );
}

function NumberField({ label, hint, value, onChange, suffix, autoFocus }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-1.5" style={{ color: NAVY }}>
        {label}
      </span>
      <div
        className="flex items-center rounded-md border bg-white overflow-hidden focus-within:ring-2"
        style={{ borderColor: LINE }}
      >
        <input
          autoFocus={autoFocus}
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0,00"
          className="w-full px-3 py-2.5 text-[15px] outline-none font-['Inter'] font-medium tabular-nums"
          style={{ color: NAVY }}
        />
        {suffix && (
          <span className="px-3 text-sm font-medium border-l flex items-center justify-center min-w-[50px]" style={{ color: SLATE, borderColor: LINE, background: MIST }}>
            {suffix}
          </span>
        )}
      </div>
      {hint && <span className="block text-xs mt-1" style={{ color: SLATE }}>{hint}</span>}
    </label>
  );
}

function StepDot({ n, active, done, label }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 font-['Inter']"
        style={{
          background: done ? NAVY : active ? "#fff" : "transparent",
          color: done ? "#fff" : active ? NAVY : SLATE,
          border: `2px solid ${done ? NAVY : active ? NAVY : LINE}`,
        }}
      >
        {done ? <CheckCircle2 size={16} /> : n}
      </div>
      <span
        className="text-sm hidden md:block whitespace-nowrap"
        style={{ color: active || done ? NAVY : SLATE, fontWeight: active ? 600 : 500 }}
      >
        {label}
      </span>
    </div>
  );
}

function NavButtons({ onBack, onNext, backLabel = "Geri", nextLabel = "Devam Et", nextDisabled }) {
  return (
    <div className="flex items-center justify-between mt-8 pt-6 border-t" style={{ borderColor: LINE }}>
      {onBack ? (
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm font-medium transition hover:bg-slate-100 cursor-pointer"
          style={{ color: SLATE }}
        >
          <ArrowLeft size={16} /> {backLabel}
        </button>
      ) : (
        <span />
      )}
      {onNext && (
        <button
          onClick={onNext}
          disabled={nextDisabled}
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-md text-sm font-semibold text-white transition disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          style={{ background: NAVY }}
        >
          {nextLabel} <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}

function Card({ children }) {
  return (
    <div className="bg-white rounded-xl border p-6 md:p-8 shadow-sm" style={{ borderColor: LINE }}>
      {children}
    </div>
  );
}

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="mb-6">
      <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: SEAL }}>
        {eyebrow}
      </span>
      <h2 className="text-2xl mt-1 font-['Source_Serif_4'] font-bold" style={{ color: NAVY }}>
        {title}
      </h2>
      {description && (
        <p className="text-sm mt-1.5 max-w-xl" style={{ color: SLATE }}>
          {description}
        </p>
      )}
    </div>
  );
}

/* ============================================================================
   LIVE INPUTS PANEL COMPONENT (GİRİLEN BİLGİLERİ CANLI GÖSTEREN PANEL)
   ========================================================================== */

function LiveEnteredValuesPanel({
  step,
  policy,
  determinedLoss,
  sumInsured,
  salvage,
  referenceValue,
  deductibleModule,
  deductibleParam,
  currency,
}) {
  const currencySymbol = CURRENCIES[currency].symbol;

  // Sadece Adım 2 ve sonrasında göster
  if (step < 2) return null;

  return (
    <div className="bg-white rounded-xl border p-5 shadow-sm space-y-3 h-fit sticky top-6" style={{ borderColor: LINE }}>
      <div className="flex items-center justify-between border-b pb-2">
        <span className="text-xs font-bold tracking-wider uppercase text-slate-500">
          Girilen Bilgiler Özeti
        </span>
        <span className="text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-medium">
          Adım {step} / 6
        </span>
      </div>

      <div className="space-y-2.5 text-xs">
        {/* Adım 1: Poliçe Türü */}
        <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
          <span className="text-slate-400">Poliçe Türü:</span>
          <span className="font-semibold text-slate-800">{policy?.label || "—"}</span>
        </div>

        {/* Adım 2: Hasar ve Sigorta Bedeli */}
        {step >= 2 && (
          <>
            <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
              <span className="text-slate-400">Tespit Edilen Hasar:</span>
              <span className="font-semibold text-slate-800">
                {determinedLoss ? formatMoney(toNumber(determinedLoss), currency) : "—"}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
              <span className="text-slate-400">Sigorta Bedeli:</span>
              <span className="font-semibold text-slate-800">
                {sumInsured ? formatMoney(toNumber(sumInsured), currency) : "—"}
              </span>
            </div>
          </>
        )}

        {/* Adım 3: Sovtaj */}
        {step >= 3 && (
          <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
            <span className="text-slate-400">Sovtaj Tutarı:</span>
            <span className="font-semibold text-slate-800">
              {salvage ? formatMoney(toNumber(salvage), currency) : "0 ₺"}
            </span>
          </div>
        )}

        {/* Adım 4: Rayiç / İkame Bedeli */}
        {step >= 4 && (
          <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
            <span className="text-slate-400">{policy?.referenceValueLabel?.split(" ")[0] || "Rayiç/İkame"}:</span>
            <span className="font-semibold text-slate-800">
              {referenceValue ? formatMoney(toNumber(referenceValue), currency) : "—"}
            </span>
          </div>
        )}

        {/* Adım 5: Muafiyet Bilgisi */}
        {step >= 5 && (
          <div className="flex justify-between items-center py-1">
            <span className="text-slate-400">Muafiyet Tipi/Değeri:</span>
            <span className="font-semibold text-slate-800">
              {deductibleModule?.label}{" "}
              {deductibleParam
                ? deductibleModule?.isPercent
                  ? `(%${deductibleParam})`
                  : `(${deductibleParam} ${currencySymbol})`
                : "—"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   MAIN APPLICATION
   ========================================================================== */

const STEP_LABELS = [
  "Poliçe Türü",
  "Hasar ve Bedeller",
  "Sovtaj",
  "Eksik Sigorta",
  "Muafiyet",
  "Sonuç Özeti",
];

export default function CompensationCalculator() {
  const [step, setStep] = useState(1);
  const [policyId, setPolicyId] = useState("fire");
  const [currency, setCurrency] = useState("TRY");

  // Inputs
  const [determinedLoss, setDeterminedLoss] = useState("");
  const [sumInsured, setSumInsured] = useState("");
  const [referenceValue, setReferenceValue] = useState("");
  const [salvage, setSalvage] = useState("");
  const [deductibleId, setDeductibleId] = useState("fixedAmount");
  const [deductibleParam, setDeductibleParam] = useState("");

  const policy = POLICY_MODULES[policyId];
  const deductibleModule = DEDUCTIBLE_MODULES[deductibleId];

  // Number conversions
  const lossN = toNumber(determinedLoss);
  const sumInsuredN = toNumber(sumInsured);
  const referenceValueN = toNumber(referenceValue);
  const salvageN = toNumber(salvage);
  const deductibleParamN = toNumber(deductibleParam);

  /* ==========================================================================
     CALCULATION LOGIC
     ========================================================================== */
  
  // 1. Net Hasar (Hasar - Sovtaj)
  const netLossAfterSalvage = Math.max(lossN - salvageN, 0);

  // 2. Eksik Sigorta Oranı
  const coverageRatio = useMemo(() => {
    if (!referenceValueN || referenceValueN <= 0 || !sumInsuredN || sumInsuredN <= 0) {
      return 1;
    }
    const ratio = sumInsuredN / referenceValueN;
    return ratio > 1 ? 1 : ratio;
  }, [sumInsuredN, referenceValueN]);

  const underinsured = referenceValueN > 0 && sumInsuredN < referenceValueN;
  const responsibleLossBeforeDeductible = netLossAfterSalvage * coverageRatio;

  // 3. Muafiyet Tutarı
  const deductibleResult = useMemo(() => {
    return deductibleModule.calculate({
      responsibleLoss: responsibleLossBeforeDeductible,
      sumInsured: sumInsuredN,
      lossN: lossN,
      param: deductibleParamN,
    });
  }, [deductibleModule, responsibleLossBeforeDeductible, sumInsuredN, lossN, deductibleParamN]);

  // Dynamic label for Step 3 in summary
  const deductibleStepLabel = useMemo(() => {
    return deductibleModule.getLabel(
      deductibleParamN || "0",
      CURRENCIES[currency].symbol
    );
  }, [deductibleModule, deductibleParamN, currency]);

  // 4. Ödenecek Net Tazminat
  const netCompensation = Math.max(responsibleLossBeforeDeductible - deductibleResult.amount, 0);

  function reset() {
    setStep(1);
    setPolicyId("fire");
    setDeterminedLoss("");
    setSumInsured("");
    setReferenceValue("");
    setSalvage("");
    setDeductibleId("fixedAmount");
    setDeductibleParam("");
  }

  return (
    <div className="min-h-screen w-full" style={{ background: MIST }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@600;700&family=Inter:wght@400;500;600;700&display=swap');
        * { font-family: 'Inter', sans-serif; }
      `}</style>

      {/* Header */}
      <header className="w-full" style={{ background: NAVY }}>
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md flex items-center justify-center" style={{ background: SEAL }}>
              <ReceiptText size={18} color={NAVY} />
            </div>
            <div>
              <h1 className="text-white text-lg font-['Source_Serif_4'] font-bold">
                Tazminat Hesaplama
              </h1>
              <p className="text-[11px] tracking-wide uppercase" style={{ color: "#9FB0C3" }}>
                Hasar & Eksik Sigorta Algoritması
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {Object.values(CURRENCIES).map((c) => (
              <button
                key={c.code}
                onClick={() => setCurrency(c.code)}
                className="w-9 h-9 rounded-md text-sm font-semibold font-['Inter'] transition cursor-pointer"
                style={{
                  background: currency === c.code ? SEAL : "transparent",
                  color: currency === c.code ? NAVY : "#9FB0C3",
                  border: `1px solid ${currency === c.code ? SEAL : "#2A3F58"}`,
                }}
                title={c.code}
              >
                {c.symbol}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-5 md:px-8 py-8 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8">
        {/* Step Nav */}
        <nav className="flex md:flex-col gap-5 md:gap-6 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
          {STEP_LABELS.map((label, i) => (
            <StepDot key={label} n={i + 1} label={label} active={step === i + 1} done={step > i + 1} />
          ))}
        </nav>

        {/* Step Content & Side Info Panel Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-6 items-start">
          <main>
            {/* STEP 1 */}
            {step === 1 && (
              <Card>
                <SectionTitle
                  eyebrow="Adım 1"
                  title="Sigorta Branşını Seçin"
                  description="Poliçe türü hesaplama şartlarına esas teşkil eder."
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  {Object.values(POLICY_MODULES).map((p) => {
                    const Icon = p.icon;
                    const active = policyId === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => setPolicyId(p.id)}
                        className="text-left p-5 rounded-lg border transition cursor-pointer"
                        style={{
                          borderColor: active ? NAVY : LINE,
                          background: active ? "#0F24380A" : "#fff",
                          borderWidth: active ? 2 : 1,
                        }}
                      >
                        <div
                          className="w-10 h-10 rounded-md flex items-center justify-center mb-3"
                          style={{ background: active ? NAVY : MIST }}
                        >
                          <Icon size={20} color={active ? "#fff" : NAVY} />
                        </div>
                        <div className="font-semibold" style={{ color: NAVY }}>
                          {p.label}
                        </div>
                        <div className="text-xs mt-0.5" style={{ color: SLATE }}>
                          {p.subLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <NavButtons onNext={() => setStep(2)} nextDisabled={!policyId} />
              </Card>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <Card>
                <SectionTitle
                  eyebrow="Adım 2"
                  title="Hasar ve Bedeller"
                  description="Tespit edilen ham hasar ile poliçede yazılı sigorta bedeli."
                />
                <div className="grid sm:grid-cols-2 gap-5">
                  <NumberField
                    label="Tespit Edilen Hasar Tutarı"
                    value={determinedLoss}
                    onChange={setDeterminedLoss}
                    suffix={CURRENCIES[currency].code}
                    autoFocus
                  />
                  <NumberField
                    label="Sigorta Bedeli"
                    value={sumInsured}
                    onChange={setSumInsured}
                    suffix={CURRENCIES[currency].code}
                  />
                </div>
                <NavButtons onBack={() => setStep(1)} onNext={() => setStep(3)} nextDisabled={!determinedLoss || !sumInsured} />
              </Card>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <Card>
                <SectionTitle
                  eyebrow="Adım 3"
                  title="Sovtaj"
                  description="Tespit edilen hasar miktarından sovtaj değeri düşülür."
                />
                <div className="max-w-md">
                  <NumberField
                    label="Sovtaj Tutarını Girin"
                    value={salvage}
                    onChange={setSalvage}
                    suffix={CURRENCIES[currency].code}
                    hint="Varsa 0 girebilir veya boş bırakabilirsiniz."
                    autoFocus
                  />
                </div>

                <div className="mt-6 rounded-lg border p-4 bg-slate-50" style={{ borderColor: LINE }}>
                  <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: SLATE }}>
                    Hesaplanan Net Hasar
                  </div>
                  <div className="text-xl font-['Inter'] font-bold mt-1" style={{ color: NAVY }}>
                    {formatMoney(netLossAfterSalvage, currency)}
                  </div>
                  <div className="text-xs mt-1" style={{ color: SLATE }}>
                    ({formatMoney(lossN, currency)} Hasar − {formatMoney(salvageN, currency)} Sovtaj)
                  </div>
                </div>

                <NavButtons onBack={() => setStep(2)} onNext={() => setStep(4)} />
              </Card>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <Card>
                <SectionTitle
                  eyebrow="Adım 4"
                  title="Eksik Sigorta Hesabı"
                  description={policy.conditionRef}
                />
                <div className="grid sm:grid-cols-2 gap-5 mb-6">
                  <NumberField
                    label={policy.referenceValueLabel}
                    hint={policy.referenceValueHint}
                    value={referenceValue}
                    onChange={setReferenceValue}
                    suffix={CURRENCIES[currency].code}
                    autoFocus
                  />
                  <div className="rounded-md p-4" style={{ background: MIST }}>
                    <div className="text-xs font-medium mb-2" style={{ color: SLATE }}>
                      Kullanılan Yöntem
                    </div>
                    <div className="text-sm font-['Inter'] font-medium" style={{ color: NAVY }}>
                      Net Hasar × (Sigorta Bedeli ÷ Sigorta Değeri)
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border p-5" style={{ borderColor: LINE }}>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <div className="text-xs" style={{ color: SLATE }}>
                        Eksik Sigorta Oranı
                      </div>
                      <div className="text-2xl font-['Inter'] font-semibold" style={{ color: NAVY }}>
                        {referenceValueN > 0 ? `${coverageRatio.toFixed(2)} (%${(coverageRatio * 100).toFixed(1)})` : "Giriş Bekleniyor..."}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs" style={{ color: SLATE }}>
                        {underinsured ? "Eksik Sigortalı Hasar Bedeli" : "Eksik Sigorta Uygulanmıyor (Tam Sigorta)"}
                      </div>
                      <div className="text-2xl font-['Inter'] font-semibold" style={{ color: NAVY }}>
                        {formatMoney(responsibleLossBeforeDeductible, currency)}
                      </div>
                    </div>
                  </div>
                </div>

                <NavButtons onBack={() => setStep(3)} onNext={() => setStep(5)} nextDisabled={!referenceValueN} />
              </Card>
            )}

            {/* STEP 5 */}
            {step === 5 && (
              <Card>
                <SectionTitle
                  eyebrow="Adım 5"
                  title="Muafiyet Tenzili"
                  description="Uygulanacak muafiyet türünü ve tutarını/oranını seçin."
                />
                <div className="grid sm:grid-cols-3 gap-3 mb-6">
                  {Object.values(DEDUCTIBLE_MODULES).map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setDeductibleId(d.id)}
                      className="text-left p-4 rounded-lg border transition cursor-pointer"
                      style={{
                        borderColor: deductibleId === d.id ? NAVY : LINE,
                        borderWidth: deductibleId === d.id ? 2 : 1,
                        background: deductibleId === d.id ? "#0F24380A" : "#fff",
                      }}
                    >
                      <div className="text-sm font-semibold" style={{ color: NAVY }}>
                        {d.label}
                      </div>
                      <div className="text-xs mt-1" style={{ color: SLATE }}>
                        {d.exampleText}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <NumberField
                    label={deductibleModule.paramLabel}
                    value={deductibleParam}
                    onChange={setDeductibleParam}
                    suffix={deductibleModule.isPercent ? "%" : CURRENCIES[currency].code}
                    autoFocus
                  />
                  <div className="rounded-md p-4" style={{ background: MIST }}>
                    <div className="text-xs font-medium mb-2" style={{ color: SLATE }}>
                      Tenzil Edilecek Tutar
                    </div>
                    <div className="text-base font-['Inter'] font-bold" style={{ color: NAVY }}>
                      − {formatMoney(deductibleResult.amount, currency)}
                    </div>
                    <div className="text-xs mt-1" style={{ color: SLATE }}>
                      {deductibleResult.detail}
                    </div>
                  </div>
                </div>

                <NavButtons onBack={() => setStep(4)} onNext={() => setStep(6)} nextLabel="Sonucu Gör" />
              </Card>
            )}

            {/* STEP 6 */}
            {step === 6 && (
              <div>
                <SectionTitle
                  eyebrow="Adım 6"
                  title="Hesaplama Özeti"
                  description={`${policy.label} · Adım Adım İşlem Sırası`}
                />

                <div className="max-w-md mx-auto space-y-6">
                  {/* ADIM ADIM HESAPLAMA FİŞİ */}
                  <div
                    className="relative rounded-md overflow-hidden"
                    style={{
                      background: "#fff",
                      boxShadow: "0 12px 32px -12px rgba(15,36,56,0.25)",
                    }}
                  >
                    <div
                      className="h-3"
                      style={{
                        backgroundImage: `radial-gradient(circle at 8px 6px, ${MIST} 5px, transparent 5.5px)`,
                        backgroundSize: "16px 12px",
                        backgroundColor: NAVY,
                      }}
                    />

                    <div className="p-6 font-['Inter']">
                      {/* 1. Adım: Ham Hasar */}
                      <TapeRow label="1. Tespit Edilen Hasar" value={formatMoney(lossN, currency)} />
                      
                      {/* 2. Adım: Sovtaj Çıkartılması */}
                      <TapeArrow note="1. Etap: Sovtaj Tenzili" />
                      <TapeRow label="Sovtaj" value={`− ${formatMoney(salvageN, currency)}`} />
                      <TapeRow label="= Net Hasar Tutarı" value={formatMoney(netLossAfterSalvage, currency)} highlight />

                      {/* 3. Adım: Eksik Sigorta Oranı */}
                      <TapeArrow note={`2. Etap: Eksik Sigorta Oranı (× ${coverageRatio.toFixed(2)})`} />
                      <TapeRow label="Sorumlu Olunan Hasar" value={formatMoney(responsibleLossBeforeDeductible, currency)} highlight />

                      {/* 4. Adım: Muafiyet Çıkartılması */}
                      <TapeArrow note={`3. Etap: ${deductibleStepLabel}`} />
                      <TapeRow label="Düşülen Muafiyet" value={`− ${formatMoney(deductibleResult.amount, currency)}`} />

                      <div className="flex justify-center my-2">
                        <ArrowDown size={16} color={SLATE} />
                      </div>

                      {/* Sonuç */}
                      <div className="mt-4 pt-5 border-t-2 border-dashed" style={{ borderColor: LINE }}>
                        <div className="text-center">
                          <div className="text-xs tracking-widest uppercase font-['Inter'] font-bold" style={{ color: SEAL }}>
                            Ödenecek Net Tazminat
                          </div>
                          <div className="text-4xl font-bold mt-1" style={{ color: NAVY }}>
                            {formatMoney(netCompensation, currency)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      className="h-3"
                      style={{
                        backgroundImage: `radial-gradient(circle at 8px 6px, ${MIST} 5px, transparent 5.5px)`,
                        backgroundSize: "16px 12px",
                        backgroundColor: NAVY,
                      }}
                    />
                  </div>

                  <div className="text-center text-xs" style={{ color: SLATE }}>
                    {policy.conditionRef}
                  </div>
                </div>

                <div className="flex justify-center mt-8">
                  <button
                    onClick={reset}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-medium border bg-white hover:bg-slate-50 transition cursor-pointer"
                    style={{ borderColor: LINE, color: NAVY }}
                  >
                    <RotateCcw size={15} /> Yeni Hesaplama Yap
                  </button>
                </div>
              </div>
            )}
          </main>

          {/* SAĞ TARAF CANLI GİRDİ ÖZETİ PANERİ */}
          <LiveEnteredValuesPanel
            step={step}
            policy={policy}
            determinedLoss={determinedLoss}
            sumInsured={sumInsured}
            salvage={salvage}
            referenceValue={referenceValue}
            deductibleModule={deductibleModule}
            deductibleParam={deductibleParam}
            currency={currency}
          />
        </div>
      </div>
    </div>
  );
}