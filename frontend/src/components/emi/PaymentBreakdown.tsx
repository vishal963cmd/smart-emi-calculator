import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { EmiResult } from '../../types/emi';
import { formatCurrency } from '../../utils/formatting';

interface PaymentBreakdownProps { result: EmiResult }

export function PaymentBreakdown({ result }: PaymentBreakdownProps) {
  const total = result.principalAmount + result.totalInterest;
  const principalPercent = total > 0 ? (result.principalAmount / total) * 100 : 0;
  const interestPercent = total > 0 ? (result.totalInterest / total) * 100 : 0;
  const segments = [
    { name: 'Principal', value: result.principalAmount, color: '#123b68' },
    { name: 'Interest', value: Math.max(0, result.totalInterest), color: '#27a99a' },
  ];

  return (
    <section aria-labelledby="breakdown-title" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Payment composition</p>
        <h2 id="breakdown-title" className="mt-1 text-lg font-semibold text-slate-900">Principal vs. interest</h2>
      </div>
      <div className="grid items-center gap-3 sm:grid-cols-[150px_1fr]">
        <div className="h-36 w-full" role="img" aria-label={`Payment composition: ${principalPercent.toFixed(1)} percent principal and ${interestPercent.toFixed(1)} percent interest`}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={segments} dataKey="value" nameKey="name" innerRadius={42} outerRadius={64} paddingAngle={3} stroke="none">
                {segments.map((segment) => <Cell key={segment.name} fill={segment.color} />)}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-4" aria-label="Payment breakdown details">
          <BreakdownRow label="Principal" value={result.principalAmount} percent={principalPercent} color="bg-[#123b68]" />
          <BreakdownRow label="Interest" value={result.totalInterest} percent={interestPercent} color="bg-[#27a99a]" />
        </div>
      </div>
      <p className="sr-only">Principal {formatCurrency(result.principalAmount)}, {principalPercent.toFixed(1)} percent. Interest {formatCurrency(result.totalInterest)}, {interestPercent.toFixed(1)} percent.</p>
    </section>
  );
}

function BreakdownRow({ label, value, percent, color }: { label: string; value: number; percent: number; color: string }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="flex items-center gap-2 text-slate-600"><i aria-hidden="true" className={`size-2.5 rounded-full ${color}`} />{label}</span>
        <span className="font-semibold text-slate-900">{formatCurrency(value)}</span>
      </div>
      <p className="ml-[18px] mt-1 text-xs text-slate-500">{percent.toFixed(1)}% of total payment</p>
    </div>
  );
}
