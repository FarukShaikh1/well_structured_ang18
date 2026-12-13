export interface TransactionAdjustmentRequest {
  accountId: string;
  transactionDate: string;
  sourceOrReason: string;
  transactionCategoryId: string;
  category: 'income' | 'transaction';
}
