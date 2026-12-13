import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { API_URL } from '../../../utils/api-url';
import { TransactionAdjustmentRequest } from '../../interfaces/transaction-adjustment-request';
import { TransactionFilterRequest } from '../../interfaces/transaction-filter-request';
import { TransactionRequest } from '../../interfaces/transaction-request';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  constructor(private http: HttpClient) {}

  getTransactionDetails(transactionId: string) {
    return this.http.get(API_URL.GET_TRANSACTION_DETAILS + transactionId);
  }

  getTransactionSummaryList(filter: TransactionFilterRequest): Observable<any> {
    return this.http.post(API_URL.GET_TRANSACTION_SUMMARY_LIST, filter);
  }

  getBalanceList(filter: TransactionFilterRequest): Observable<any> {
    return this.http.post(API_URL.GET_BALANCE_LIST, filter);
  }

  getTransactionReportList(filter: TransactionFilterRequest): Observable<any> {
    return this.http.post(API_URL.GET_TRANSACTION_REPORT_LIST, filter);
  }

  getCategoryWiseReportList(filter: TransactionFilterRequest): Observable<any> {
    return this.http.post(API_URL.GET_CATEGORY_WISE_REPORT_LIST, filter);
  }

  getBudgetWiseReportList(filter: TransactionFilterRequest): Observable<any> {
    return this.http.post(API_URL.GET_BUDGET_WISE_REPORT_LIST, filter);
  }

  getEmergencyReturnReportList(): Observable<any> {
    return this.http.get(API_URL.GET_EMERGENCYRETURN_REPORT_LIST);
  }

  getTransactionList(filter: TransactionFilterRequest): Observable<any> {
    return this.http.post(API_URL.GET_TRANSACTION_LIST, filter);
  }

  addTransaction(TransactionRequest: TransactionRequest): Observable<any> {
    return this.http.post(API_URL.ADD_TRANSACTION, TransactionRequest);
  }

  adjustTransaction(transactionAdjustmentForm: TransactionAdjustmentRequest[]): Observable<any> {
    return this.http.post(API_URL.TRANSACTION_ADJUSTMENT, transactionAdjustmentForm);
  }

  updateTransaction(TransactionRequest: TransactionRequest): Observable<any> {
    return this.http.put(API_URL.UPDATE_TRANSACTION, TransactionRequest);
  }

  deleteTransaction(transactionId: string): Observable<any> {
    return this.http.delete(API_URL.DELETE_TRANSACTION + transactionId);
  }

  getTransactionSuggestionList(): Observable<any> {
    return this.http.get(API_URL.GET_TRANSACTION_SUGGESTION_LIST);
  }

  getAvailAmount(onDate: string = '', accountId: string = ''): Observable<any> {
    const params = new HttpParams().set('date', onDate).set('accountId', accountId);
    return this.http.get(API_URL.GET_AVAIL_AMOUNT, { params: params });
  }
}
