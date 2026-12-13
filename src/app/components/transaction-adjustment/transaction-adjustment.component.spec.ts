import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionAdjustmentComponent } from './transaction-adjustment.component';

describe('TransactionAdjustmentComponent', () => {
  let component: TransactionAdjustmentComponent;
  let fixture: ComponentFixture<TransactionAdjustmentComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TransactionAdjustmentComponent],
    });
    fixture = TestBed.createComponent(TransactionAdjustmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
