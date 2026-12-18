import { CommonModule } from '@angular/common';
import { Component, HostListener, Input, OnChanges, OnInit } from '@angular/core';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';
import { ApplicationConstants } from '../../../../utils/application-constants';
import { TransactionReportResponse } from '../../../interfaces/transaction-report-response';

@Component({
  selector: 'app-transaction-report-chart',
  standalone: true,
  imports: [CommonModule, NgChartsModule],
  templateUrl: './transaction-report-chart.component.html',
  styleUrls: ['./transaction-report-chart.component.scss'],
})
export class TransactionReportChartComponent implements OnInit, OnChanges {
  @Input() reportData: TransactionReportResponse[] = [];
  @Input() reportType: string = 'sourceWise';
  barChartOptions: ChartOptions<'bar'> | undefined;

  private getTextColor(): string {
    const stored = localStorage.getItem('app-theme');
    const isDarkMode = stored === 'dark';
    return isDarkMode ? '#FFFFFF' : '#000000';
  }
  barThickness = 10;
  barChartWidth = 800;

  private isMobile = false;
  private widthPerBar = 80;
  barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [],
  };

  private updateChartLayout(recordCount: number): void {
    const screenWidth = window.innerWidth;

    this.isMobile = screenWidth <= 992;

    if (this.isMobile) {
      this.widthPerBar = 40;

      if (recordCount < 10) {
        this.barThickness = 15;
      } else if (recordCount < 20) {
        this.barThickness = 8;
      } else if (recordCount < 40) {
        this.barThickness = 5;
      } else {
        this.barThickness = 2;
      }
    } else {
      this.widthPerBar = 50;

      if (recordCount < 10) {
        this.barThickness = 20;
      } else if (recordCount < 20) {
        this.barThickness = 10;
      } else if (recordCount < 40) {
        this.barThickness = 5;
      } else {
        this.barThickness = 2;
      }
    }

    this.barChartWidth = Math.max(screenWidth - (this.isMobile ? 85 : 100), recordCount * this.widthPerBar);

    this.loadBarChartOptions();
  }
  loadBarChartOptions() {
    this.barChartOptions = {
      responsive: false,
      maintainAspectRatio: false,

      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => `${context.dataset.label}: ₹${context.parsed.y}`,
          },
        },
      },

      scales: {
        x: {
          offset: true,
          ticks: {
            autoSkip: false,
            maxRotation: this.isMobile ? 60 : 45,
            minRotation: this.isMobile ? 60 : 45,
            color: this.getTextColor(),
            font: {
              size: this.isMobile ? 10 : 12,
            },
          },
          grid: {
            display: false,
          },
        },

        y: {
          beginAtZero: true,
          grid: {
            display: true,
          },
          ticks: {
            color: this.getTextColor(),
            font: {
              size: this.isMobile ? 10 : 12,
            },
          },
        },
      },

      datasets: {
        bar: {
          barThickness: this.barThickness,
          maxBarThickness: this.barThickness,
          categoryPercentage: 0.8,
          barPercentage: 0.9,
        },
      },
    };
  }
  ngOnInit(): void {
    this.loadBarChartOptions();
  }
  ngOnChanges(): void {
    if (!this.reportData?.length) return;

    const labels =
      this.reportType === ApplicationConstants.REPORT_TYPE_CATEGORY_WISE
        ? this.reportData.map((item) => item.categoryName || 'Unknown')
        : this.reportData.map((item) => item.sourceOrReason || 'Unknown');

    const takenAmounts = this.reportData.map((x) => x.takenAmount || 0);
    const givenAmounts = this.reportData.map((x) => x.givenAmount || 0);

    // Dynamically adjust chart according to screen and record count
    this.updateChartLayout(labels.length);

    this.barChartData = {
      labels,
      datasets: [
        {
          label: 'Income',
          data: takenAmounts,
          backgroundColor: '#4CAF50',
        },
        {
          label: 'Expense',
          data: givenAmounts,
          backgroundColor: '#F44336',
        },
      ],
    };
  }
  @HostListener('window:resize')
  onWindowResize(): void {
    if (this.reportData?.length) {
      this.updateChartLayout(this.reportData.length);
    }
  }
}
