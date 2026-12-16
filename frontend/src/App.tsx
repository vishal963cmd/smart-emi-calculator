import { lazy, Suspense, useMemo, useState } from 'react';
import { Activity, Calculator, Clock3, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import { DEFAULT_VALUES, LIMITS } from './constants/calculator';
import type { EmiRequest } from './types/emi';
import { useEmiCalculation } from './hooks/useEmiCalculation';
import { RangeInput } from './components/common/RangeInput';
const PaymentBreakdown = lazy(() => import('./components/emi/PaymentBreakdown').then((module) => ({ default: module.PaymentBreakdown })));
import { formatCurrency, formatTenure } from './utils/formatting';
import { validateInputs } from './utils/validation';

export default function App() {
  const [values, setValues] = useState<EmiRequest>(DEFAULT_VALUES);
  const errors = useMemo(() => validateInputs(values), [values]);
  const { result, loading, error } = useEmiCalculation(values);

  const update = (field: keyof EmiRequest, value: number) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const reset = () => setValues(DEFAULT_VALUES);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f4f7fb] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-7 lg:px-10">
          <a href="#main" className="flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
            <span className="grid size-11 place-items-center rounded-2xl bg-[#123b68] text-white shadow-md shadow-blue-950/15"><Calculator size={21} /></span>
            <span>
              <span className="block text-[15px] font-bold tracking-tight text-[#102d4d]">Smart EMI Calculator</span>
              <span className="hidden text-xs text-slate-500 sm:block">Plan your loan with confidence</span>
            </span>
          </a>
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800"><ShieldCheck size={15} /> Planning estimate</span>
        </div>
      </header>

      <section id="main" className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-7 sm:pt-12 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-teal-700"><Sparkles size={15} /> Loan planning, made clear</div>
            <h1 className="text-3xl font-bold tracking-tight text-[#102d4d] sm:text-4xl">Plan your monthly EMI</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">Adjust your loan details to see a clear estimate of your monthly payment and total cost.</p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200"><Activity size={16} className="text-teal-700" /> Reducing-balance estimate</span>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.04fr)_minmax(370px,0.96fr)] lg:gap-6">
          <section aria-labelledby="loan-details-title" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_-18px_rgba(15,41,68,0.24)] sm:p-7">
            <div className="mb-7 flex items-start justify-between gap-4">
              <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-blue-700">01 · Loan details</p><h2 id="loan-details-title" className="mt-1 text-xl font-semibold text-[#102d4d]">Set your loan parameters</h2></div>
              <button type="button" onClick={reset} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-700"><RotateCcw size={15} /> Reset</button>
            </div>

            <div className="space-y-7">
              <LoanField label="Loan amount" id="loan-amount" value={values.loanAmount} min={LIMITS.loanAmount.min} max={LIMITS.loanAmount.max} step={LIMITS.loanAmount.step} prefix="₹" error={errors.loanAmount} onChange={(value) => update('loanAmount', value)} />
              <LoanField label="Annual interest rate" id="interest-rate" value={values.annualInterestRate} min={LIMITS.annualInterestRate.min} max={LIMITS.annualInterestRate.max} step={LIMITS.annualInterestRate.step} suffix="%" error={errors.annualInterestRate} onChange={(value) => update('annualInterestRate', value)} />
              <LoanField label="Loan tenure" id="tenure" value={values.tenureMonths} min={LIMITS.tenureMonths.min} max={LIMITS.tenureMonths.max} step={LIMITS.tenureMonths.step} suffix="months" error={errors.tenureMonths} onChange={(value) => update('tenureMonths', value)} />
            </div>

            <div className="mt-7 flex items-start gap-3 rounded-xl bg-[#f4f8fc] p-4 text-sm leading-5 text-slate-600">
              <Clock3 size={17} className="mt-0.5 shrink-0 text-blue-700" />
              <p>Tenure: <strong className="font-semibold text-slate-800">{Number.isFinite(values.tenureMonths) ? formatTenure(values.tenureMonths) : '—'}</strong>. Your estimate updates as you adjust the values.</p>
            </div>
          </section>

          <div className="space-y-5">
            <section aria-labelledby="result-title" aria-live="polite" className="overflow-hidden rounded-2xl bg-[#102d4d] p-6 text-white shadow-[0_12px_34px_-16px_rgba(16,45,77,0.58)] sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div><p className="text-xs font-bold uppercase tracking-[0.17em] text-blue-200">02 · Your estimate</p><h2 id="result-title" className="mt-1 text-lg font-semibold">Monthly EMI</h2></div>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-blue-100">INR · per month</span>
              </div>
              {loading ? (
                <div className="mt-7 h-12 animate-pulse rounded-lg bg-white/10" aria-label="Calculating your EMI" role="status" />
              ) : result ? (
                <p className="mt-5 break-words text-4xl font-bold tracking-tight sm:text-5xl">{formatCurrency(result.monthlyEmi)}</p>
              ) : (
                <p className="mt-6 text-lg font-medium text-blue-100">{error && Object.keys(errors).length === 0 ? 'Estimate unavailable' : 'Preparing your estimate…'}</p>
              )}
              {error && Object.keys(errors).length === 0 && <p className="mt-3 rounded-lg bg-rose-400/15 px-3 py-2 text-sm text-rose-100" role="alert">{error}</p>}
              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-white/15 pt-5">
                <SummaryValue label="Principal amount" value={result ? formatCurrency(result.principalAmount) : '—'} />
                <SummaryValue label="Total interest" value={result ? formatCurrency(result.totalInterest) : '—'} />
                <SummaryValue label="Total payment" value={result ? formatCurrency(result.totalPayment) : '—'} />
                <SummaryValue label="Annual rate" value={`${values.annualInterestRate}%`} />
                <SummaryValue label="Loan tenure" value={Number.isFinite(values.tenureMonths) ? formatTenure(values.tenureMonths) : '—'} />
              </div>
              <p className="mt-5 text-xs leading-5 text-blue-100/75">An estimate for planning only. A lender’s repayment schedule may differ due to fees, dates, and rounding.</p>
            </section>

            {result ? <Suspense fallback={<BreakdownPlaceholder loading />}><PaymentBreakdown result={result} /></Suspense> : (
              <BreakdownPlaceholder />
            )}
          </div>
        </div>

        <footer className="mt-10 flex flex-col gap-2 border-t border-slate-200 pt-5 text-xs leading-5 text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>Smart EMI Calculator · A Credit Samadhaan assessment project</span>
          <span>Estimates are informational and are not a loan offer.</span>
        </footer>
      </section>
    </main>
  );
}

interface LoanFieldProps {
  label: string;
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
  error?: string;
  onChange: (value: number) => void;
}

function LoanField({ label, id, value, min, max, step, prefix, suffix, error, onChange }: LoanFieldProps) {
  const sliderValue = Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
  const displayValue = Number.isFinite(value) ? String(value) : '';
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-slate-800">{label}</label>
        <span className="text-xs text-slate-500">{prefix ? 'INR' : suffix === '%' ? 'Per annum' : 'Repayment period'}</span>
      </div>
      <div className={`flex h-12 items-center rounded-xl border bg-white transition focus-within:ring-2 ${error ? 'border-rose-300 focus-within:border-rose-500 focus-within:ring-rose-100' : 'border-slate-300 focus-within:border-blue-600 focus-within:ring-blue-100'}`}>
        {prefix && <span className="pl-3 text-base font-semibold text-slate-500">{prefix}</span>}
        <input
          id={id}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-base font-semibold tabular-nums text-[#102d4d] outline-none"
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={displayValue}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error ${id}-range` : `${id}-range`}
          onChange={(event) => onChange(event.currentTarget.value === '' ? Number.NaN : Number(event.currentTarget.value))}
        />
        {suffix && <span className="pr-3 text-sm text-slate-500">{suffix}</span>}
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs text-rose-700" role="alert">{error}</p>}
      <RangeInput id={`${id}-range`} label={label} value={sliderValue} min={min} max={max} step={step} onChange={onChange} />
      <div className="mt-1 flex justify-between text-[11px] text-slate-500"><span>{prefix ? '₹1,000' : suffix === '%' ? '0%' : '1 month'}</span><span>{prefix ? '₹10,00,00,000' : suffix === '%' ? '36%' : '360 months'}</span></div>
    </div>
  );
}

function SummaryValue({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-blue-100/75">{label}</p><p className="mt-1 break-words text-sm font-semibold tabular-nums text-white">{value}</p></div>;
}

function BreakdownPlaceholder({ loading = false }: { loading?: boolean }) {
  return (
    <section aria-label={loading ? 'Loading payment breakdown' : 'Payment breakdown placeholder'} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Payment composition</p>
      <h2 className="mt-1 text-lg font-semibold text-slate-900">Principal vs. interest</h2>
      <p className="mt-4 text-sm leading-6 text-slate-500">{loading ? 'Preparing your payment breakdown…' : 'Your payment breakdown will appear here once the estimate is ready.'}</p>
    </section>
  );
}
