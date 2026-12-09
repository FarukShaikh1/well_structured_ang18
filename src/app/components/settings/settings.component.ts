import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { ColumnDefinition } from 'tabulator-tables';

import {
  ApplicationConstantHtml,
  ApplicationModules,
  ApplicationTableConstants,
  ConfigurationTabs,
  UIStrings,
  UserConfig,
} from '../../../utils/application-constants';

import { CacheService } from '../../services/cache/cache.service';
import { ConfigurationService } from '../../services/configuration/configuration.service';
import { GlobalService } from '../../services/global/global.service';
import { LoaderService } from '../../services/loader/loader.service';
import { LocalStorageService } from '../../services/local-storage/local-storage.service';
import { UserService } from '../../services/user/user.service';

import { ConfigurationDetailsComponent } from '../configuration-details/configuration-details.component';
import { ConfirmationDialogComponent } from '../shared/confirmation-dialog/confirmation-dialog.component';
import { TabulatorGridComponent } from '../shared/tabulator-grid/tabulator-grid.component';
import { ToasterComponent } from '../shared/toaster/toaster.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [TabulatorGridComponent, ConfigurationDetailsComponent, ConfirmationDialogComponent, ToasterComponent],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(ConfigurationDetailsComponent)
  configDetailsComponent!: ConfigurationDetailsComponent;

  @ViewChild(ToasterComponent)
  toaster!: ToasterComponent;

  @ViewChild(ConfirmationDialogComponent)
  confirmationDialog!: ConfirmationDialogComponent;

  ConfigurationTabs = ConfigurationTabs;
  UserConfig = UserConfig;

  activeTab: ConfigurationTabs = ConfigurationTabs.OCCASION_TYPE;

  isSuperAdmin = false;

  selectedUserId = '';
  selectedId = '';
  selectedConfig = '';
  currentConfig = '';

  userList: any[] = [];

  accountModulePermissions: any;
  occasionTypePermissions: any;
  relationsPermissions: any;
  transactionCategoriesPermissions: any;

  public paginationSize = ApplicationTableConstants.DEFAULT_RECORDS_PER_PAGE;
  public allowCSVExport = false;
  public allowPrint = true;
  public allowAdd = false;
  public allowRefresh = true;
  public filterColumns: ColumnDefinition[] = [];

  isAccountGridLoading = false;
  isOccasionTypeGridLoading = false;
  isRelationGridLoading = false;
  isTransactionCategoryGridLoading = false;

  accountColumnConfig: ColumnDefinition[] = [];
  occasionTypeColumnConfig: ColumnDefinition[] = [];
  relationColumnConfig: ColumnDefinition[] = [];
  transactionCategoryColumnConfig: ColumnDefinition[] = [];

  filteredAccountTableData: Record<string, any>[] = [];
  filteredOccasionTypeTableData: Record<string, any>[] = [];
  filteredRelationTableData: Record<string, any>[] = [];
  filteredTransactionCategoryTableData: Record<string, any>[] = [];

  accountTableData: Record<string, any>[] = [];
  occasionTypeTableData: Record<string, any>[] = [];
  relationTableData: Record<string, any>[] = [];
  transactionCategoryTableData: Record<string, any>[] = [];

  private reloadGridSubscription?: Subscription;

  private documentClickHandler = (event: Event): void => {
    const target = event.target;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    const button = target.closest('.OPTIONS_MENU_THREE_DOTS') as HTMLElement | null;

    if (button) {
      const rowId = button.getAttribute('data-row-id');

      if (rowId) {
        const menuOptions = this.getRowMenuOptions(rowId);

        if (menuOptions) {
          this.globalService.showGlobalDropdownMenu(button, menuOptions);
        }
      }

      event.stopPropagation();
      return;
    }

    document.getElementById('globalDropdownMenu')?.remove();
  };

  constructor(
    private configurationService: ConfigurationService,
    public globalService: GlobalService,
    private userService: UserService,
    private cacheService: CacheService,
    private loaderService: LoaderService,
    private localStorageService: LocalStorageService,
  ) {}

  ngOnInit(): void {
    this.accountModulePermissions = this.globalService.getModulePermission(ApplicationModules.ACCOUNTS);

    this.occasionTypePermissions = this.globalService.getModulePermission(ApplicationModules.OCCASION_TYPES);

    this.relationsPermissions = this.globalService.getModulePermission(ApplicationModules.RELATIONS);

    this.transactionCategoriesPermissions = this.globalService.getModulePermission(ApplicationModules.TRANSACTION_CATEGORIES);

    const loggedInUser = this.localStorageService.getLoggedInUserData();

    this.selectedUserId = loggedInUser?.id ?? '';
    this.isSuperAdmin = loggedInUser?.roleName === 'Super Admin';

    if (this.isSuperAdmin) {
      this.getUserList();
    }

    this.setInitialTab();

    this.accountColumnConfiguration();
    this.transactionCategoryColumnConfiguration();
    this.relationColumnConfiguration();
    this.occasionTypeColumnConfiguration();

    this.loadAllConfigGrids();

    this.reloadGridSubscription = this.globalService.reloadGrid$.subscribe((listName: string) => {
      if (listName === ApplicationModules.SETTINGS && this.currentConfig) {
        this.clearConfigCache(this.currentConfig);
        this.loadConfigGrid(this.selectedUserId, this.currentConfig);
      }
    });
  }

  ngAfterViewInit(): void {
    document.addEventListener('click', this.documentClickHandler);
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.documentClickHandler);
    this.reloadGridSubscription?.unsubscribe();
  }

  // Tab management

  setInitialTab(): void {
    const availableTabs: {
      tab: ConfigurationTabs;
      hasAccess: boolean;
    }[] = [
      {
        tab: ConfigurationTabs.ACCOUNT,
        hasAccess: this.accountModulePermissions?.view,
      },
      {
        tab: ConfigurationTabs.OCCASION_TYPE,
        hasAccess: this.occasionTypePermissions?.view,
      },
      {
        tab: ConfigurationTabs.RELATION,
        hasAccess: this.relationsPermissions?.view,
      },
      {
        tab: ConfigurationTabs.TRANSACTION_CATEGORY,
        hasAccess: this.transactionCategoriesPermissions?.view,
      },
    ];

    const firstAvailableTab = availableTabs.find((item) => item.hasAccess);

    if (firstAvailableTab) {
      this.activeTab = firstAvailableTab.tab;
    }
  }

  setActiveTab(tab: ConfigurationTabs): void {
    this.activeTab = tab;
  }

  // Configuration grid management

  loadAllConfigGrids(): void {
    const configs = [UserConfig.ACCOUNT, UserConfig.TRANSACTION_CATEGORY, UserConfig.OCCASION_TYPE, UserConfig.RELATION];

    configs.forEach((config) => {
      this.loadConfigGrid(this.selectedUserId, config);
    });
  }

  loadConfigGrid(userId: string, config: string): void {
    this.setGridLoading(config, true);

    const cachedData = this.cacheService.get<any[]>(config);

    if (cachedData) {
      this.setGridData(config, cachedData);
      this.setGridLoading(config, false);
      return;
    }

    this.configurationService.getConfigList(userId, config).subscribe({
      next: (result: any) => {
        const data = result?.data ?? [];

        this.cacheService.set(config, data);
        this.setGridData(config, data);
        this.setGridLoading(config, false);
      },
      error: (error: any) => {
        console.error(`Error loading configuration: ${config}`, error);
        this.setGridLoading(config, false);
      },
    });
  }

  private setGridData(config: string, data: Record<string, any>[]): void {
    switch (config) {
      case UserConfig.ACCOUNT:
        this.accountTableData = data;
        this.filteredAccountTableData = [...data];
        break;

      case UserConfig.TRANSACTION_CATEGORY:
        this.transactionCategoryTableData = data;
        this.filteredTransactionCategoryTableData = [...data];
        break;

      case UserConfig.OCCASION_TYPE:
        this.occasionTypeTableData = data;
        this.filteredOccasionTypeTableData = [...data];
        break;

      case UserConfig.RELATION:
        this.relationTableData = data;
        this.filteredRelationTableData = [...data];
        break;
    }
  }

  private setGridLoading(config: string, isLoading: boolean): void {
    switch (config) {
      case UserConfig.ACCOUNT:
        this.isAccountGridLoading = isLoading;
        break;

      case UserConfig.TRANSACTION_CATEGORY:
        this.isTransactionCategoryGridLoading = isLoading;
        break;

      case UserConfig.OCCASION_TYPE:
        this.isOccasionTypeGridLoading = isLoading;
        break;

      case UserConfig.RELATION:
        this.isRelationGridLoading = isLoading;
        break;
    }
  }

  // Grid column configurations

  accountColumnConfiguration(): void {
    this.accountColumnConfig = [
      {
        title: UIStrings.COLUMN_TITLES.ACCOUNT_NAME,
        field: 'configurationName',
        sorter: 'string',
      },
      {
        title: UIStrings.COLUMN_TITLES.DESCRIPTION,
        field: 'description',
        sorter: 'string',
      },
      {
        title: UIStrings.COLUMN_TITLES.DISPLAY_ORDER,
        field: 'displayOrder',
        sorter: 'alphanum',
      },
      {
        title: UIStrings.COLUMN_TITLES.STATUS,
        field: 'isActive',
        sorter: 'string',
        formatter: this.globalService.statusFormatter.bind(this),
      },
      {
        title: '',
        field: '',
        maxWidth: 70,
        formatter: this.globalService.hidebuttonFormatter.bind(this),
        cellClick: (_e, cell) => {
          this.hideGridRow(this.filteredAccountTableData, UserConfig.ACCOUNT, cell.getRow().getData()['id']);
        },
        hozAlign: 'center',
        headerSort: false,
        print: false,
      },
      {
        title: '',
        field: 'option',
        maxWidth: 70,
        formatter: this.globalService.threeDotsFormatter.bind(this),
        hozAlign: 'center',
        headerSort: false,
        print: false,
      },
    ];
  }

  transactionCategoryColumnConfiguration(): void {
    this.transactionCategoryColumnConfig = [
      {
        title: UIStrings.COLUMN_TITLES.TRANSACTION_CATEGORY_NAME,
        field: 'configurationName',
        sorter: 'string',
      },
      {
        title: UIStrings.COLUMN_TITLES.DESCRIPTION,
        field: 'description',
        sorter: 'string',
      },
      {
        title: UIStrings.COLUMN_TITLES.DISPLAY_ORDER,
        field: 'displayOrder',
        sorter: 'alphanum',
      },
      {
        title: UIStrings.COLUMN_TITLES.STATUS,
        field: 'isActive',
        sorter: 'string',
        formatter: this.globalService.statusFormatter.bind(this),
      },
      {
        title: '',
        field: '',
        maxWidth: 70,
        formatter: this.globalService.hidebuttonFormatter.bind(this),
        cellClick: (_e, cell) => {
          this.hideGridRow(this.filteredTransactionCategoryTableData, UserConfig.TRANSACTION_CATEGORY, cell.getRow().getData()['id']);
        },
        hozAlign: 'center',
        headerSort: false,
        print: false,
      },
      {
        title: '',
        field: 'option',
        maxWidth: 70,
        formatter: this.globalService.threeDotsFormatter.bind(this),
        hozAlign: 'center',
        headerSort: false,
        print: false,
      },
    ];
  }

  occasionTypeColumnConfiguration(): void {
    this.occasionTypeColumnConfig = [
      {
        title: UIStrings.COLUMN_TITLES.OCCASION_TYPE_NAME,
        field: 'configurationName',
        sorter: 'string',
      },
      {
        title: UIStrings.COLUMN_TITLES.DESCRIPTION,
        field: 'description',
        sorter: 'string',
      },
      {
        title: UIStrings.COLUMN_TITLES.DISPLAY_ORDER,
        field: 'displayOrder',
        sorter: 'alphanum',
      },
      {
        title: UIStrings.COLUMN_TITLES.STATUS,
        field: 'isActive',
        sorter: 'string',
        formatter: this.globalService.statusFormatter.bind(this),
      },
      {
        title: '',
        field: '',
        maxWidth: 70,
        formatter: this.globalService.hidebuttonFormatter.bind(this),
        cellClick: (_e, cell) => {
          this.hideGridRow(this.filteredOccasionTypeTableData, UserConfig.OCCASION_TYPE, cell.getRow().getData()['id']);
        },
        hozAlign: 'center',
        headerSort: false,
        print: false,
      },
      {
        title: '',
        field: 'option',
        maxWidth: 70,
        formatter: this.globalService.threeDotsFormatter.bind(this),
        hozAlign: 'center',
        headerSort: false,
        print: false,
      },
    ];
  }

  relationColumnConfiguration(): void {
    this.relationColumnConfig = [
      {
        title: UIStrings.COLUMN_TITLES.RELATION_TYPE_NAME,
        field: 'configurationName',
        sorter: 'string',
      },
      {
        title: UIStrings.COLUMN_TITLES.DESCRIPTION,
        field: 'description',
        sorter: 'string',
      },
      {
        title: UIStrings.COLUMN_TITLES.DISPLAY_ORDER,
        field: 'displayOrder',
        sorter: 'alphanum',
      },
      {
        title: UIStrings.COLUMN_TITLES.STATUS,
        field: 'isActive',
        sorter: 'string',
        formatter: this.globalService.statusFormatter.bind(this),
      },
      {
        title: '',
        field: '',
        maxWidth: 70,
        formatter: this.globalService.hidebuttonFormatter.bind(this),
        cellClick: (_e, cell) => {
          this.hideGridRow(this.filteredRelationTableData, UserConfig.RELATION, cell.getRow().getData()['id']);
        },
        hozAlign: 'center',
        headerSort: false,
        print: false,
      },
      {
        title: '',
        field: 'option',
        maxWidth: 70,
        formatter: this.globalService.threeDotsFormatter.bind(this),
        hozAlign: 'center',
        headerSort: false,
        print: false,
      },
    ];
  }

  // Row actions

  private hideGridRow(data: Record<string, any>[], config: string, id: unknown): void {
    const filteredData = data.filter((item) => String(item['id']) !== String(id));

    this.setGridData(config, filteredData);
  }

  private getRowMenuOptions(rowId: string) {
    const configurations = [
      {
        data: this.accountTableData,
        config: UserConfig.ACCOUNT,
      },
      {
        data: this.transactionCategoryTableData,
        config: UserConfig.TRANSACTION_CATEGORY,
      },
      {
        data: this.relationTableData,
        config: UserConfig.RELATION,
      },
      {
        data: this.occasionTypeTableData,
        config: UserConfig.OCCASION_TYPE,
      },
    ];

    for (const item of configurations) {
      const rowData = item.data.find((row) => String(row['id']) === rowId);

      if (rowData) {
        return this.generateOptionsMenu(rowData, item.config);
      }
    }

    return null;
  }

  generateOptionsMenu(rowData: Record<string, any>, config: string): Array<{ label: string; action: () => void }> {
    const menu: Array<{ label: string; action: () => void }> = [
      {
        label: ApplicationConstantHtml.CONFIG_EDIT_LABLE,
        action: () => {
          this.openDetailsPopup(String(rowData['id']), config);
        },
      },
      {
        label: ApplicationConstantHtml.DEACTIVATE_LABLE,
        action: () => {
          this.deactivateItem(String(rowData['id']), config);
        },
      },
    ];

    if (!rowData['isUsed']) {
      menu.push({
        label: ApplicationConstantHtml.DELETE_LABLE,
        action: () => {
          this.deleteItem(String(rowData['id']), config);
        },
      });
    }

    return menu;
  }

  openDetailsPopup(id: string, config: string): void {
    this.currentConfig = config;

    this.configDetailsComponent.openDetailsPopup(id, config);

    setTimeout(() => {
      const button = document.querySelector('#openConfigDetailsButton') as HTMLElement | null;

      button?.click();
    }, 100);
  }

  // Refresh and cache management

  private clearConfigCache(config: string): void {
    localStorage.removeItem(config);
  }

  refreshData(): void {
    const configs = [UserConfig.ACCOUNT, UserConfig.TRANSACTION_CATEGORY, UserConfig.OCCASION_TYPE, UserConfig.RELATION];

    configs.forEach((config) => {
      this.clearConfigCache(config);
    });

    this.loadAllConfigGrids();
  }

  // Delete configuration

  deleteItem(id: string, config: string): void {
    if (!id) {
      return;
    }

    this.selectedId = id;
    this.selectedConfig = config;

    this.confirmationDialog.openConfirmationPopup('Confirmation', 'Are you sure you want to delete? This action cannot be undone.');
  }

  handleConfirmResult(isConfirmed: boolean): void {
    if (!isConfirmed) {
      return;
    }

    this.loaderService.showLoader('Deleting ...');

    this.configurationService.deleteConfiguration(this.selectedId, this.selectedConfig).subscribe({
      next: (res: any) => {
        this.toaster.showMessage(res.message, res.success ? 'success' : 'error');

        this.loaderService.hideLoader();

        if (res.success) {
          this.clearConfigCache(this.selectedConfig);
          this.loadConfigGrid(this.selectedUserId, this.selectedConfig);
        }
      },
      error: (error: any) => {
        console.error('Error deleting configuration:', error);
        this.loaderService.hideLoader();
      },
    });
  }

  // Deactivate configuration

  deactivateItem(id: string, config: string): void {
    this.configurationService.deactivateConfiguration(id, config).subscribe({
      next: () => {
        this.clearConfigCache(config);
        this.loadConfigGrid(this.selectedUserId, config);

        this.toaster.showMessage('Record deactivated successfully.', 'success');
      },
      error: (error: any) => {
        console.error('Error deactivating configuration:', error);
        this.toaster.showMessage(error?.message ?? 'Unable to deactivate record.', 'error');
      },
    });
  }

  // User management

  getUserList(): void {
    this.loaderService.showLoader();

    this.userService.getUserList().subscribe({
      next: (result: any) => {
        this.userList = result?.data ?? [];
        this.loaderService.hideLoader();
      },
      error: (error: any) => {
        console.error('Error fetching user list:', error);

        this.toaster.showMessage(error?.message ?? 'Unable to fetch users.', 'error');

        this.loaderService.hideLoader();
      },
    });
  }

  changeUser(event: Event): void {
    const select = event.target as HTMLSelectElement;

    this.selectedUserId = select.value;

    const configs = [UserConfig.ACCOUNT, UserConfig.TRANSACTION_CATEGORY, UserConfig.OCCASION_TYPE, UserConfig.RELATION];

    configs.forEach((config) => {
      this.clearConfigCache(config);
    });

    if (!this.selectedUserId) {
      return;
    }

    this.loadAllConfigGrids();
  }
}
