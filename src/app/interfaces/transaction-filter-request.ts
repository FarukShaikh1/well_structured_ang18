export interface TransactionFilterRequest {
  fromDate: string;
  toDate: string;
  minAmount: number;
  maxAmount: number;
  sourceOrReason: string;
}
