import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { firstValueFrom, Subscription } from 'rxjs';
import { CellComponent } from 'tabulator-tables';

import { API_URL } from '../../../utils/api-url';
import {
  ApplicationConstantHtml,
  ApplicationModules,
  ApplicationTableConstants,
  CollectionTabs,
  DdlConfig,
  NavigationURLs,
  UIStrings,
} from '../../../utils/application-constants';

import { TruncatePipe } from '../../common/truncate.pipe';
import { ModulePermission } from '../../interfaces/module-permission';
import { AssetService } from '../../services/asset/asset.service';
import { CacheService } from '../../services/cache/cache.service';
import { CurrencyCoinService } from '../../services/currency-coin/currency-coin.service';
import { GlobalService } from '../../services/global/global.service';
import { LoaderService } from '../../services/loader/loader.service';
import { LocalStorageService } from '../../services/local-storage/local-storage.service';

import { CurrencyCoinDetailsComponent } from '../currency-coin-details/currency-coin-details.component';
import { MyProfileComponent } from '../my-profile/my-profile.component';
import { NewsArticleComponent } from '../news-article/news-article.component';
import { ConfirmationDialogComponent } from '../shared/confirmation-dialog/confirmation-dialog.component';
import { PrintColumnDefinition, TabulatorGridComponent } from '../shared/tabulator-grid/tabulator-grid.component';
import { ToasterComponent } from '../shared/toaster/toaster.component';

@Component({
  selector: 'app-currency-coin',
  standalone: true,
  templateUrl: './currency-coin.component.html',
  styleUrls: ['./currency-coin.component.scss'],
  imports: [
    CommonModule,
    TabulatorGridComponent,
    ToasterComponent,
    ConfirmationDialogComponent,
    CurrencyCoinDetailsComponent,
    TruncatePipe,
    MyProfileComponent,
    NewsArticleComponent,
  ],
})
export class CurrencyCoinComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(ToasterComponent)
  toaster!: ToasterComponent;

  @ViewChild(CurrencyCoinDetailsComponent)
  currencyCoinDetailsComponent!: CurrencyCoinDetailsComponent;

  @ViewChild(ConfirmationDialogComponent)
  confirmationDialog!: ConfirmationDialogComponent;

  // Constants
  CollectionTabs = CollectionTabs;
  basePath = API_URL.ATTACHMENT;

  // Filters
  selectedCountry: string[] = [];
  selectedType: string[] = [];
  typeList: any[] = [];
  lableForTypeDropDown = 'Select types to filter';

  // Search
  searchText = '';

  // Details
  id = '';
  assetId = '';

  // Permissions
  currencyPermissions: ModulePermission = {
    view: false,
    add: false,
    edit: false,
    delete: false,
    download: false,
    upload: false,
    approve: false,
    reject: false,
  };

  // Main table data
  tableData: Record<string, any>[] = [];
  filteredTableData: Record<string, any>[] = [];
  filteredCoinList: any[] = [];
  columnConfig: PrintColumnDefinition[] = [];

  // Summary data
  summaryTableData: Record<string, any>[] = [];
  filteredSummaryTableData: Record<string, any>[] = [];
  summaryTableColumnConfig: PrintColumnDefinition[] = [];

  // Table settings
  paginationSize = ApplicationTableConstants.DEFAULT_RECORDS_PER_PAGE;
  allowCSVExport = true;
  allowPrint = true;
  allowRefresh = true;
  filterColumns: PrintColumnDefinition[] = [];
  allowColumnFilters = true;

  // Tabs
  viewMode: CollectionTabs = CollectionTabs.GALLERY_VIEW;
  selectedTab: CollectionTabs = CollectionTabs.GALLERY_VIEW;

  // Image viewer
  currentIndex = 0;
  scale = 1;
  transformStyle = 'scale(1)';
  slideInterval?: ReturnType<typeof setInterval>;
  touchStartX = 0;
  touchEndX = 0;

  private reloadGridSubscription?: Subscription;

  private documentClickHandler = (event: Event): void => {
    const target = event.target as HTMLElement;
    const button = target.closest('.OPTIONS_MENU_THREE_DOTS') as HTMLElement | null;

    if (button) {
      const rowId = button.getAttribute('data-row-id');

      if (rowId) {
        const rowData = this.tableData.find((row) => String(row['id']) === rowId);

        if (rowData) {
          this.globalService.showGlobalDropdownMenu(button, this.generateOptionsMenu(rowData));
        }
      }

      event.stopPropagation();
      return;
    }

    document.getElementById('globalDropdownMenu')?.remove();
  };

  private keyboardHandler = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowRight') {
      this.nextImage();
    } else if (event.key === 'ArrowLeft') {
      this.prevImage();
    } else if (event.key === 'Escape') {
      document.getElementById('imageViewerModal')?.click();
    }
  };

  constructor(
    private currencyCoinService: CurrencyCoinService,
    private assetService: AssetService,
    private localStorageService: LocalStorageService,
    public globalService: GlobalService,
    private cacheService: CacheService,
    private loaderService: LoaderService,
  ) {}

  // Initialization

  async ngOnInit(): Promise<void> {
    this.currencyPermissions = this.globalService.getModulePermission(ApplicationModules.COIN_NOTE_COLLECTION);

    this.columnConfiguration();

    this.typeList = this.localStorageService.getCommonListItems(DdlConfig.COIN_TYPES) ?? [];

    if (!this.typeList.length) {
      this.globalService.setValuesInLocalStorage();

      setTimeout(() => {
        this.typeList = this.localStorageService.getCommonListItems(DdlConfig.COIN_TYPES) ?? [];
      }, 1000);
    }

    this.reloadGridSubscription = this.globalService.reloadGrid$.subscribe(async (listName: string) => {
      if (listName === ApplicationModules.COIN_NOTE_COLLECTION) {
        await this.loadGrid();
        this.applyFilters();
      }
    });

    await this.loadGrid();
    this.loadSummaryGrid();
  }

  ngAfterViewInit(): void {
    document.addEventListener('click', this.documentClickHandler);
  }

  ngOnDestroy(): void {
    this.reloadGridSubscription?.unsubscribe();

    document.removeEventListener('click', this.documentClickHandler);
    document.removeEventListener('keydown', this.keyboardHandler);

    this.stopSlideshow();
  }

  // Image handling

  removeBlur(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.classList.remove('blur-load');
  }

  openFullscreenImage(imageUrl: string): void {
    this.currentIndex = this.filteredCoinList.findIndex((item) => item.imagePathSasUrl === imageUrl);

    if (this.currentIndex === -1) {
      this.currentIndex = 0;
    }

    const modalElement = document.getElementById('imageViewerModal');

    if (!modalElement) {
      return;
    }

    const modal = new (window as any).bootstrap.Modal(modalElement);

    this.resetZoom();
    modal.show();
    this.enableKeyboard();
  }

  nextImage(): void {
    if (!this.filteredCoinList.length) {
      return;
    }

    this.currentIndex = (this.currentIndex + 1) % this.filteredCoinList.length;

    this.resetZoom();
  }

  prevImage(): void {
    if (!this.filteredCoinList.length) {
      return;
    }

    this.currentIndex = (this.currentIndex - 1 + this.filteredCoinList.length) % this.filteredCoinList.length;

    this.resetZoom();
  }

  jumpTo(index: number): void {
    this.currentIndex = index;
    this.resetZoom();
  }

  // Zoom

  zoomIn(): void {
    this.scale += 0.1;
    this.transformStyle = `scale(${this.scale})`;
  }

  zoomOut(): void {
    if (this.scale > 0.2) {
      this.scale -= 0.1;
    }

    this.transformStyle = `scale(${this.scale})`;
  }

  resetZoom(): void {
    this.scale = 0.8;
    this.transformStyle = 'scale(0.8)';
  }

  // Mobile swipe

  touchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0].screenX;
  }

  touchMove(event: TouchEvent): void {
    this.touchEndX = event.changedTouches[0].screenX;
  }

  touchEnd(): void {
    if (this.touchEndX < this.touchStartX - 50) {
      this.nextImage();
    } else if (this.touchEndX > this.touchStartX + 50) {
      this.prevImage();
    }
  }

  // Keyboard

  enableKeyboard(): void {
    document.removeEventListener('keydown', this.keyboardHandler);
    document.addEventListener('keydown', this.keyboardHandler);
  }

  // Slideshow

  startSlideshow(): void {
    this.stopSlideshow();
    this.slideInterval = setInterval(() => this.nextImage(), 3000);
  }

  stopSlideshow(): void {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
      this.slideInterval = undefined;
    }
  }

  // Default rare coins

  selectDefaultRareCoins(): void {
    this.selectedType = ['Indian Rare Coin'];
    this.lableForTypeDropDown = 'Indian Rare Coin';
    this.applyFilters();
  }

  // Reload

  async reloadData(): Promise<void> {
    localStorage.removeItem(NavigationURLs.CURRENCY_LIST);
    localStorage.removeItem(NavigationURLs.CURRENCY_SUMMARY);
    localStorage.removeItem(NavigationURLs.CURRENCY_GALLERY);

    await this.loadGrid();
    this.loadSummaryGrid();
    this.applyFilters();
  }

  // Column configuration

  columnConfiguration(): void {
    this.columnConfig = [
      {
        title: UIStrings.COLUMN_TITLES.COIN_NOTE_NAME,
        field: 'coinNoteName',
        sorter: 'alphanum',
        minWidth: 200,
        printWidth: '10%',
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search name',
      },
      {
        title: UIStrings.COLUMN_TITLES.COUNTRY,
        field: 'countryName',
        sorter: 'alphanum',
        minWidth: 120,
        printWidth: '10%',
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search country',
      },
      {
        title: UIStrings.COLUMN_TITLES.REAL_VALUE,
        field: 'actualValue',
        sorter: 'alphanum',
        formatter: this.amountColorFormatter.bind(this),
        bottomCalcFormatter: this.amountColorFormatter.bind(this),
        bottomCalcFormatterParams: {
          symbol: '',
          precision: 2,
        },
        minWidth: 90,
        printWidth: '10%',
        headerFilter: 'number',
        headerFilterPlaceholder: 'Search by value',
      },
      {
        title: UIStrings.COLUMN_TITLES.INDIAN_VALUE,
        field: 'indianValue',
        sorter: 'alphanum',
        formatter: this.amountColorFormatter.bind(this),
        bottomCalc: 'sum',
        bottomCalcFormatter: this.amountColorFormatter.bind(this),
        bottomCalcFormatterParams: {
          symbol: '',
          precision: 2,
        },
        minWidth: 90,
        printWidth: '10%',
        headerFilter: 'number',
        headerFilterPlaceholder: 'Search by Indian value',
      },
      {
        title: UIStrings.COLUMN_TITLES.OTHER_DETAILS,
        field: 'description',
        sorter: 'alphanum',
        minWidth: 200,
        printWidth: '20%',
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search by description',
      },
      {
        title: 'ExtractedText',
        field: 'extractedText',
        sorter: 'alphanum',
        minWidth: 200,
        printWidth: '20%',
      },
      {
        title: 'GeneratedDescription',
        field: 'generatedDescription',
        sorter: 'alphanum',
        minWidth: 200,
        print: false,
      },
      {
        title: UIStrings.COLUMN_TITLES.PIC,
        field: 'thumbnailPath',
        formatter: this.globalService.blobThumbnailFormatter.bind(this.globalService),
        printFormatter: (row: any) => {
          const thumbnailPath = row['thumbnailPathSasUrl'];

          if (thumbnailPath) {
            return `
              <div class="print-thumbnail-wrapper">
                <img
                  src="${thumbnailPath}"
                  class="print-thumbnail-img" />
              </div>
            `;
          }

          return '';
        },
        cellClick: (_event, cell) => {
          const collectionCoinId = cell.getRow().getData()['id'];
          this.currencyCoinDetails(collectionCoinId);
        },
        minWidth: 70,
        maxWidth: 100,
        printWidth: '10%',
      },
      {
        title: '',
        field: '',
        minWidth: 50,
        maxWidth: 70,
        formatter: this.globalService.hidebuttonFormatter.bind(this.globalService),
        cellClick: (_event, cell) => {
          const collectionCoinId = cell.getRow().getData()['id'];
          this.hideCollectionCoin(collectionCoinId);
        },
        headerSort: false,
        print: false,
      },
      {
        title: '',
        field: 'option',
        minWidth: 50,
        maxWidth: 70,
        formatter: this.globalService.threeDotsFormatter.bind(this.globalService),
        hozAlign: 'center',
        headerSort: false,
        print: false,
      },
    ];

    this.summaryTableColumnConfig = [
      {
        title: UIStrings.COLUMN_TITLES.COUNTRY,
        field: 'countryName',
        sorter: 'alphanum',
        minWidth: 150,
        printAlign: 'left',
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search by country name',
      },
      {
        title: UIStrings.COLUMN_TITLES.CURRENCY,
        field: 'currencyName',
        sorter: 'alphanum',
        formatter: (cell) => {
          const data = cell.getRow().getData();

          return `${data['currencyCode']} (${data['currencySymbol']}) - ${data['currencyName']}`;
        },
        minWidth: 180,
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search by currency',
      },
      {
        title: UIStrings.COLUMN_TITLES.COINS,
        field: 'numberOfCoins',
        sorter: 'alphanum',
        headerHozAlign: 'center',
        hozAlign: 'center',
        vertAlign: 'middle',
        bottomCalc: 'sum',
        minWidth: 100,
        printAlign: 'center',
        headerFilter: 'number',
        headerFilterPlaceholder: 'Search by number of coins',
      },
      {
        title: UIStrings.COLUMN_TITLES.NOTES,
        field: 'numberOfNotes',
        sorter: 'alphanum',
        headerHozAlign: 'center',
        hozAlign: 'center',
        bottomCalc: 'sum',
        minWidth: 100,
        printAlign: 'center',
        headerFilter: 'number',
        headerFilterPlaceholder: 'Search by number of notes',
      },
      {
        title: UIStrings.COLUMN_TITLES.TOTAL,
        field: 'total',
        sorter: 'alphanum',
        headerHozAlign: 'center',
        hozAlign: 'center',
        bottomCalc: 'sum',
        minWidth: 120,
        printAlign: 'center',
        headerFilter: 'number',
        headerFilterPlaceholder: 'Search by number of coins & notes',
      },
      {
        title: '',
        field: '',
        minWidth: 50,
        maxWidth: 70,
        formatter: this.globalService.hidebuttonFormatter.bind(this.globalService),
        cellClick: (_event, cell) => {
          const countryName = cell.getRow().getData()['countryName'];
          this.hideFromSummary(countryName);
        },
        headerSort: false,
        print: false,
      },
    ];
  }

  // Options menu

  generateOptionsMenu(rowData: Record<string, any>): Array<{ label: string; action: () => void }> {
    const menu: Array<{ label: string; action: () => void }> = [
      {
        label: ApplicationConstantHtml.EDIT_LABLE,
        action: () => this.currencyCoinDetails(rowData['id']),
      },
      {
        label: ApplicationConstantHtml.DELETE_LABLE,
        action: () => this.deleteCurrencyCoin(rowData['id'], rowData['assetId']),
      },
    ];

    if (!rowData['isVerified']) {
      menu.push({
        label: ApplicationConstantHtml.APPROVE_LABLE,
        action: () => this.approveCurrencyCoin(rowData['id']),
      });
    }

    return menu;
  }

  // Hide records

  hideFromSummary(countryName: string): void {
    this.filteredSummaryTableData = this.filteredSummaryTableData.filter((item) => item['countryName'] !== countryName);
  }

  hideCollectionCoin(collectionCoinId: string | number): void {
    this.filteredTableData = this.filteredTableData.filter((item) => String(item['id']) !== String(collectionCoinId));

    this.filteredCoinList = this.filteredCoinList.filter((item) => String(item['id']) !== String(collectionCoinId));
  }

  // Load main grid

  async loadGrid(): Promise<void> {
    this.loaderService.showLoader(UIStrings.LOADERS.LOADING_CURRENCY_DATA);

    try {
      const cacheKey = NavigationURLs.CURRENCY_LIST;
      const cachedData = this.cacheService.get<any[]>(cacheKey);

      if (cachedData) {
        this.tableData = cachedData;
        this.filteredTableData = [...cachedData];
        this.filteredCoinList = [...cachedData];
        return;
      }

      const result: any = await firstValueFrom(this.currencyCoinService.getCurrencyCoinList());

      const data = result?.data ?? [];

      this.tableData = data;
      this.filteredTableData = [...data];
      this.filteredCoinList = [...data];

      this.cacheService.set(cacheKey, data);
    } catch (error) {
      console.error('Error loading currency collection:', error);
      this.toaster?.showMessage('Unable to load currency collection.', 'error');
    } finally {
      this.loaderService.hideLoader();
    }
  }

  // Load summary grid

  loadSummaryGrid(): void {
    const cacheKey = NavigationURLs.CURRENCY_SUMMARY;
    const cachedData = this.cacheService.get<any[]>(cacheKey);

    if (cachedData) {
      this.summaryTableData = cachedData;
      this.filteredSummaryTableData = [...cachedData];
      return;
    }

    this.loaderService.showLoader('Loading currency summary...');

    this.currencyCoinService.getCurrencyCoinSummary().subscribe({
      next: (result: any) => {
        const data = result?.data ?? [];

        this.summaryTableData = data;
        this.filteredSummaryTableData = [...data];

        this.cacheService.set(cacheKey, data);
        this.loaderService.hideLoader();
      },
      error: (error: any) => {
        console.error('Error loading currency summary:', error);
        this.loaderService.hideLoader();
      },
    });
  }

  // Amount formatter

  amountColorFormatter(cell: CellComponent): string {
    const columnName = cell.getColumn().getField();
    const coinData = cell.getRow().getData();
    const columnValue = Number(coinData[columnName]);

    const formattedValue = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(columnValue);

    if (columnValue !== 0) {
      return `<span style="font-weight:bold">${formattedValue}</span>`;
    }

    return '<span></span>';
  }

  // Search

  filterGridSearchText(event: Event): void {
    this.searchText = (event.target as HTMLInputElement).value.toLowerCase();

    this.applyFilters();
  }

  // Details

  currencyCoinDetails(data: string): void {
    this.currencyCoinDetailsComponent.openDetailsPopup(data);

    setTimeout(() => {
      const button = document.querySelector('#openDetailsButton') as HTMLElement | null;

      if (button) {
        button.click();
      } else {
        console.error('openDetailsButton not found');
      }
    }, 120);
  }

  // Approve

  approveCurrencyCoin(data: string): void {
    this.currencyCoinService.approveCurrencyCoin(data).subscribe({
      next: () => {
        this.toaster.showMessage('Record Approved Successfully.', 'success');

        this.reloadData();
      },
      error: (error: any) => {
        console.error('Error approving currency coin:', error);
        this.toaster.showMessage('Unable to approve record.', 'error');
      },
    });
  }

  // Delete

  deleteCurrencyCoin(currencyCoinId: string, assetId: string): void {
    if (!currencyCoinId) {
      return;
    }

    this.id = currencyCoinId;
    this.assetId = assetId;

    this.confirmationDialog.openConfirmationPopup(
      'Confirmation',
      'Are you sure you want to delete this currency coin? This action cannot be undone.',
    );
  }

  // Confirm delete

  handleConfirmResult(isConfirmed: boolean): void {
    if (!isConfirmed) {
      return;
    }

    if (this.assetId) {
      this.assetService.deleteAsset(this.assetId).subscribe({
        next: () => {
          this.toaster.showMessage('Asset deleted successfully.', 'success');
        },
        error: (error: any) => {
          console.error('Error deleting asset:', error);
          this.toaster.showMessage('Failed to delete the asset.', 'error');
        },
      });
    }

    this.currencyCoinService.deleteCurrencyCoin(this.id).subscribe({
      next: () => {
        this.toaster.showMessage('Record Deleted Successfully.', 'success');

        this.reloadData();
      },
      error: (error: any) => {
        console.error('Error deleting currency coin:', error);
        this.toaster.showMessage('Unable to delete record.', 'error');
      },
    });
  }

  // Filters

  applyFilters(): void {
    const filtered = this.tableData.filter((item) => {
      const matchesCoinName = item['coinNoteName']?.toLowerCase().includes(this.searchText);

      const matchesCountryName = item['countryName']?.toLowerCase().includes(this.searchText);

      const matchesCurrencyType = item['currencyCoinType']?.toLowerCase().includes(this.searchText);

      const matchesActualValue = item['actualValue']?.toString()?.toLowerCase().includes(this.searchText);

      const matchesIndianValue = item['indianValue']?.toString()?.toLowerCase().includes(this.searchText);

      const matchesDescription = item['description']?.toLowerCase().includes(this.searchText);

      const matchesGeneratedDescription = item['generatedDescription']?.toLowerCase().includes(this.searchText);

      const matchesExtractedText = item['extractedText']?.toLowerCase().includes(this.searchText);

      const matchesCountry = this.selectedCountry.length === 0 || this.selectedCountry.includes(item['countryName']);

      const matchesType = this.selectedType.length === 0 || this.selectedType.includes(item['currencyCoinType']);

      return (
        (matchesCoinName ||
          matchesCountryName ||
          matchesActualValue ||
          matchesIndianValue ||
          matchesDescription ||
          matchesGeneratedDescription ||
          matchesExtractedText ||
          matchesCurrencyType) &&
        matchesCountry &&
        matchesType
      );
    });

    this.filteredTableData = filtered;
    this.filteredCoinList = filtered;

    // Summary filters

    this.filteredSummaryTableData = this.summaryTableData.filter((item) => {
      const matchesCountryName = item['countryName']?.toLowerCase().includes(this.searchText);

      const matchesCurrencyName = item['currencyName']?.toLowerCase().includes(this.searchText);

      const matchesCurrencyCode = item['currencyCode']?.toLowerCase().includes(this.searchText);

      const matchesCurrencySymbol = item['currencySymbol']?.toLowerCase().includes(this.searchText);

      const matchesCoinCount = String(item['numberOfCoins']) === this.searchText;

      const matchesNoteCount = String(item['numberOfNotes']) === this.searchText;

      const matchesTotalCount = String(item['total']) === this.searchText;

      const matchesCountry = this.selectedCountry.length === 0 || this.selectedCountry.includes(item['countryName']);

      return (
        (matchesCountryName ||
          matchesCurrencyName ||
          matchesCurrencyCode ||
          matchesCurrencySymbol ||
          matchesCoinCount ||
          matchesNoteCount ||
          matchesTotalCount) &&
        matchesCountry
      );
    });
  }

  // Type filter

  toggleAllTypeCheck(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    this.selectedType = checked ? this.typeList.map((item: any) => item.listItemName) : [];

    this.getTypeDropdownLabel();
    this.applyFilters();
  }

  toggleTypeCheck(event: Event, typeName: string): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      if (!this.selectedType.includes(typeName)) {
        this.selectedType.push(typeName);
      }
    } else {
      this.selectedType = this.selectedType.filter((item) => item !== typeName);
    }

    this.getTypeDropdownLabel();
    this.applyFilters();
  }

  getTypeDropdownLabel(): void {
    if (this.selectedType.length === 0) {
      this.lableForTypeDropDown = '';
    } else if (this.selectedType.length === this.typeList.length) {
      this.lableForTypeDropDown = 'All';
    } else {
      this.lableForTypeDropDown = this.selectedType.join(', ');
    }
  }

  // Tab change

  setView(mode: CollectionTabs): void {
    this.viewMode = mode;
    this.selectedTab = mode;
  }
}
