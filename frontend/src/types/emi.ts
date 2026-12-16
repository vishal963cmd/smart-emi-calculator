export interface EmiRequest {
  loanAmount: number;
  annualInterestRate: number;
  tenureMonths: number;
}

export interface EmiResult {
  monthlyEmi: number;
  principalAmount: number;
  totalInterest: number;
  totalPayment: number;
  currency: 'INR';
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  details?: Record<string, string>;
}
