import { CommonModule, DatePipe } from '@angular/common';
import { Component, ElementRef, OnInit, Renderer2, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

import flatpickr from 'flatpickr';
import { of } from 'rxjs';
import { ApplicationConstants, ApplicationModules, DdlConfig } from '../../../utils/application-constants';
import { TransactionAdjustmentRequest } from '../../interfaces/transaction-adjustment-request';
import { GlobalService } from '../../services/global/global.service';
import { LoaderService } from '../../services/loader/loader.service';
import { TransactionService } from '../../services/transaction/transaction.service';
import { ToasterComponent } from '../shared/toaster/toaster.component';

interface Account {
  id: string;
  configurationName: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
  isDeleted: boolean;
  sourceOrReasonList: any[];
}

@Component({
  selector: 'app-transaction-adjustment',
  standalone: true,
  templateUrl: './transaction-adjustment.component.html',
  imports: [ReactiveFormsModule, ToasterComponent, CommonModule],
  providers: [DatePipe],
  styleUrls: ['./transaction-adjustment.component.scss'],
})
export class TransactionAdjustmentComponent implements OnInit {
  @ViewChild(ToasterComponent) toaster!: ToasterComponent;
  @ViewChild('adjustmentPopup') adjustmentPopup!: ElementRef<HTMLDivElement>;
  @ViewChild('btnCloseDetailsPopup') btnCloseTransactionPopup!: ElementRef;

  transactionAdjustmentForm: FormGroup;

  accountList: Account[] = [];

  todaysDate = new Date();
  loggedInUserId = '';
  bootstrap: any;
  private adjustmentModal?: any;

  constructor(
    private fb: FormBuilder,
    private transactionService: TransactionService,
    public globalService: GlobalService,
    private loaderService: LoaderService,
    private renderer: Renderer2,
    private datepipe: DatePipe,
  ) {
    this.transactionAdjustmentForm = this.fb.group({});
  }

  ngOnInit(): void {
    this.transactionAdjustmentForm.controls['transactionDate'].patchValue(
      this.datepipe.transform(new Date(), ApplicationConstants.GLOBAL_NUMERIC_DATE_FORMAT),
    );

    this.loadAccountList();
  }

  ngAfterViewInit() {
    flatpickr('#transactionDate', {
      dateFormat: 'd/m/Y',
      defaultDate: new Date(),
    });
  }

  // Load active accounts
  loadAccountList(): void {
    const accounts = this.globalService.getConfigList(DdlConfig.ACCOUNTS) || [];

    this.accountList = accounts
      .filter((account: any) => account.isActive && !account.isDeleted)
      .sort((a: any, b: any) => a.displayOrder - b.displayOrder)
      .map((account: any) => ({
        ...account,
        sourceOrReasonList: [],
      }));

    this.createAccountForm();
  }

  // Create dynamic form controls using account ID
  createAccountForm(): void {
    const accountGroups: Record<string, FormGroup> = {};

    this.accountList.forEach((account) => {
      accountGroups[account.id] = this.fb.group({
        transactionDate: [this.formatDate(this.todaysDate)],
        sourceOrReason: [''],
        availableBalance: [0],
        availableInHand: [''],
        adjustmentAmount: [0],
      });
    });

    this.transactionAdjustmentForm = this.fb.group(accountGroups);
  }

  // Format date for HTML date input
  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Open Bootstrap modal
  openAdjustmentPopup(): void {
    this.loggedInUserId = localStorage.getItem('userId') || '';

    this.loadAccountList();

    const model = document.getElementById('adjustmentPopup');
    if (model) {
      this.renderer.setStyle(model, 'display', 'block');
    }
    for (let account of this.accountList) {
      this.dateChange(account);
    }
  }

  // Get nested account form
  private getAccountForm(account: Account): FormGroup {
    return this.transactionAdjustmentForm.get(account.id) as FormGroup;
  }

  // Date change
  dateChange(account: Account): void {
    const accountForm = this.getAccountForm(account);
    const selectedDate = accountForm.get('transactionDate')?.value;

    this.setAvailBalance(selectedDate, account);
  }

  // Get available balance
  setAvailBalance(date: string, account: Account): void {
    if (!date) {
      return;
    }

    this.transactionService.getAvailAmount(date, account.id).subscribe({
      next: (res: any) => {
        const accountForm = this.getAccountForm(account);

        accountForm.patchValue({
          availableBalance: Number(res.data) || 0,
        });

        this.calculateAmount(account);
      },
      error: (error) => {
        console.error(`Error loading balance for ${account.configurationName}:`, error);
      },
    });
  }

  // Calculate spent/gain amount
  calculateAmount(account: Account): void {
    const accountForm = this.getAccountForm(account);

    const availableBalance = Number(accountForm.get('availableBalance')?.value) || 0;

    const availableInHand = Number(accountForm.get('availableInHand')?.value) || 0;

    const adjustmentAmount = availableBalance - availableInHand;
    accountForm.patchValue({
      adjustmentAmount,
    });
    if (availableInHand !== 0) {
      accountForm.patchValue({
        sourceOrReason: adjustmentAmount > 0 ? 'Missing' : 'Unknown',
      });
    }
  }

  // Submit adjustment
  submitTransactionAdjustment(): void {
    if (this.transactionAdjustmentForm.invalid) {
      this.transactionAdjustmentForm.markAllAsTouched();
      return;
    }

    const formValue = this.transactionAdjustmentForm.getRawValue();

    const adjustmentData = this.accountList
      .map((account) => ({
        accountId: account.id,
        accountName: account.configurationName,
        ...formValue[account.id],
      }))
      .filter((account) => Number(account.availableInHand) !== 0);

    if (!adjustmentData.length) {
      return;
    }
    console.log('Transaction Adjustment Data:', adjustmentData);
    if (adjustmentData.length === 0) {
      console.log('Please enter valid amount for at least one account.');
      return;
    }
    // Call your save API here.
    this.submitAdjustTransaction(adjustmentData);
  }

  submitAdjustTransaction(request: TransactionAdjustmentRequest[]) {
    this.transactionService.adjustTransaction(request).subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.toaster.showMessage(res.message, 'success');
          this.globalService.removeTransactionGridFromLocalStorage();
          this.renderer.selectRootElement(this.btnCloseTransactionPopup?.nativeElement).click();
          this.globalService.triggerGridReload(ApplicationModules.TRANSACTIONS);
          this.loaderService.hideLoader();
          return res.data;
        }
      },
      error: (error: any) => {
        this.renderer.selectRootElement(this.btnCloseTransactionPopup?.nativeElement).click();
        this.toaster.showMessage(error?.message, 'error');
        this.loaderService.hideLoader();
        return of(null);
      },
    });
  }
  private buildSplits() {
    return this.accountList
      .map((acc: any) => ({
        accountId: acc.id,
        category: this.transactionAdjustmentForm.value['category_' + acc.id] || 'transaction',
        amount: this.transactionAdjustmentForm.value[acc.id] || 0,
      }))
      .filter((split: any) => split.amount.availableInHand && split.amount.availableInHand !== 0);
  }
  closePopup() {
    const model = document.getElementById('detailsPopup');
    if (model) {
      this.renderer.setStyle(model, 'display', 'none');
    }
    this.transactionAdjustmentForm.reset();
  }
}
