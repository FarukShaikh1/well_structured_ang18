import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ColumnDefinition } from 'tabulator-tables';

import {
  ApplicationConstantHtml,
  ApplicationModules,
  ApplicationTableConstants,
  Messages,
  NavigationURLs,
  UserTabs,
} from '../../../utils/application-constants';

import { ModulePermission } from '../../interfaces/module-permission';
import { CacheService } from '../../services/cache/cache.service';
import { GlobalService } from '../../services/global/global.service';
import { LoaderService } from '../../services/loader/loader.service';
import { UserService } from '../../services/user/user.service';

import { DayDetailsComponent } from '../day-details/day-details.component';
import { SettingsComponent } from '../settings/settings.component';
import { ConfirmationDialogComponent } from '../shared/confirmation-dialog/confirmation-dialog.component';
import { TabulatorGridComponent } from '../shared/tabulator-grid/tabulator-grid.component';
import { ToasterComponent } from '../shared/toaster/toaster.component';
import { UserDetailsComponent } from '../user-details/user-details.component';
import { UserPermissionComponent } from '../user-permission/user-permission.component';
import { UserRegistrationApprovalComponent } from '../user-registration-approval/user-registration-approval.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    ToasterComponent,
    UserDetailsComponent,
    DayDetailsComponent,
    TabulatorGridComponent,
    ConfirmationDialogComponent,
    UserRegistrationApprovalComponent,
    UserPermissionComponent,
    SettingsComponent,
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css',
})
export class UserListComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(ToasterComponent) toaster!: ToasterComponent;
  @ViewChild(UserDetailsComponent) userDetailsComponent!: UserDetailsComponent;
  @ViewChild(DayDetailsComponent) dayDetailsComponent!: DayDetailsComponent;
  @ViewChild(ConfirmationDialogComponent)
  confirmModalComponent!: ConfirmationDialogComponent;

  UserTabs = UserTabs;

  activeTab: UserTabs = UserTabs.PENDING_USERS;

  filteredTableData: Record<string, unknown>[] = [];
  tableData: Record<string, unknown>[] = [];
  columnConfig: ColumnDefinition[] = [];
  filterColumns: ColumnDefinition[] = [];

  paginationSize = ApplicationTableConstants.DEFAULT_RECORDS_PER_PAGE;

  allowCSVExport = false;
  allowPrint = true;
  allowAdd = false;
  allowRefresh = true;

  cacheKey = NavigationURLs.USER_LIST;

  activeUserModulePermissions!: ModulePermission;
  pendingApprovalsModulePermissions!: ModulePermission;
  settingsModulePermissions!: ModulePermission;
  permissionModulePermissions!: ModulePermission;

  private documentClickHandler!: (event: Event) => void;

  private transactionId = '';

  constructor(
    private userService: UserService,
    public globalService: GlobalService,
    private loaderService: LoaderService,
    private cacheService: CacheService,
  ) {}

  ngOnInit(): void {
    this.activeUserModulePermissions = this.globalService.getModulePermission(ApplicationModules.USERS);

    this.pendingApprovalsModulePermissions = this.globalService.getModulePermission(ApplicationModules.PENDING_USERS);

    this.permissionModulePermissions = this.globalService.getModulePermission(ApplicationModules.USER_PERMISSIONS);

    this.settingsModulePermissions = this.globalService.getModulePermission(ApplicationModules.SETTINGS);

    this.setInitialTab();
    this.columnConfiguration();
    this.loadGrid();

    this.globalService.reloadGrid$.subscribe((listName: string) => {
      if (listName === ApplicationModules.USERS) {
        this.refreshData();
      }
    });

    this.globalService.refreshList$.subscribe((listName: string) => {
      if (listName === ApplicationModules.USERS) {
        this.refreshData();
      }
    });
  }

  ngAfterViewInit(): void {
    this.documentClickHandler = (event: Event) => {
      const target = event.target as HTMLElement;

      if (target.closest('.OPTIONS_MENU_THREE_DOTS')) {
        const button = target.closest('.OPTIONS_MENU_THREE_DOTS') as HTMLElement;
        const rowId = button.getAttribute('data-row-id');

        if (rowId) {
          const rowData = this.tableData.find((row) => row['id'] == rowId);

          if (rowData) {
            const menuOptions = this.generateOptionsMenu(rowData);
            this.globalService.showGlobalDropdownMenu(button, menuOptions);
          }
        }

        event.stopPropagation();
      } else {
        document.getElementById('globalDropdownMenu')?.remove();
      }
    };

    document.addEventListener('click', this.documentClickHandler);
  }

  ngOnDestroy(): void {
    if (this.documentClickHandler) {
      document.removeEventListener('click', this.documentClickHandler);
    }
  }

  /**
   * Set initial tab based on available permissions.
   */
  private setInitialTab(): void {
    if (this.pendingApprovalsModulePermissions.view) {
      this.activeTab = UserTabs.PENDING_USERS;
    } else if (this.activeUserModulePermissions.view) {
      this.activeTab = UserTabs.ACTIVE_USERS;
    } else if (this.permissionModulePermissions.view) {
      this.activeTab = UserTabs.USER_PERMISSIONS;
    } else if (this.settingsModulePermissions.view) {
      this.activeTab = UserTabs.SETTINGS;
    }
  }

  /**
   * Change active tab.
   */
  setActiveTab(tab: UserTabs): void {
    this.activeTab = tab;
  }

  /**
   * Configure user grid columns.
   */
  private columnConfiguration(): void {
    this.columnConfig = [
      {
        title: 'Name',
        field: 'firstName',
        sorter: 'string',
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search name',
      },
      {
        title: 'Email Id',
        field: 'emailAddress',
        sorter: 'string',
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search email',
      },
      {
        title: 'Mobile Number',
        field: 'mobileNumber',
        sorter: 'alphanum',
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search mobile number',
      },
      {
        title: 'Role',
        field: 'roleName',
        sorter: 'string',
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search role',
      },
      {
        title: 'Status',
        field: 'isLocked',
        sorter: 'string',
        formatter: this.globalService.isLockedFormatter.bind(this),
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search status',
      },
      {
        title: '',
        field: '',
        maxWidth: 70,
        formatter: this.globalService.hidebuttonFormatter.bind(this),
        cellClick: (e, cell) => {
          const id = cell.getRow().getData()['id'];
          this.hideUser(id);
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

  /**
   * Generate grid options menu.
   */
  private generateOptionsMenu(rowData: Record<string, any>): Array<{ label: string; action: () => void }> {
    return [
      {
        label: ApplicationConstantHtml.EDIT_LABLE,
        action: () => this.openDayDetailsPopup(rowData['id']),
      },
      {
        label: ApplicationConstantHtml.DELETE_LABLE,
        action: () => this.deactivateUser(rowData['id'], true),
      },
    ];
  }

  /**
   * Deactivate or reactivate user.
   */
  deactivateUser(id: string, isDeactivate: boolean): void {
    if (!id) {
      return;
    }

    if (isDeactivate) {
      this.confirmModalComponent.openConfirmationPopup(
        'Confirmation',
        'Are you sure you want to deactivate this user? Once deactivated, the user will no longer be able to log in.',
      );
    } else {
      this.confirmModalComponent.openConfirmationPopup('Confirmation', 'Are you sure you want to reactivate this user?');
    }
  }

  /**
   * Confirmation callback.
   */
  handleConfirmResult(result: boolean): void {
    if (!result) {
      return;
    }
  }

  /**
   * Refresh user grid.
   */
  refreshData(): void {
    this.cacheService.clear(this.cacheKey);
    this.loadGrid();
  }

  /**
   * Load users.
   */
  private loadGrid(): void {
    const cachedData = this.cacheService.get<Record<string, unknown>[]>(this.cacheKey);

    if (cachedData) {
      this.tableData = cachedData;
      this.filteredTableData = cachedData;
      return;
    }

    this.loaderService.showLoader('Loading users...');

    this.userService.getAllUsers().subscribe({
      next: (result: any) => {
        if (result) {
          this.tableData = result.data;
          this.filteredTableData = result.data;
          this.cacheService.set(this.cacheKey, result.data);
        } else {
          console.error(Messages.ERROR_IN_FETCH_USER);
          this.toaster.showMessage(Messages.ERROR_IN_FETCH_USER, 'error');
        }

        this.loaderService.hideLoader();
      },
      error: (error: any) => {
        console.error(Messages.ERROR_IN_FETCH_USER, error);
        this.loaderService.hideLoader();
      },
    });
  }

  /**
   * Hide user from current grid.
   */
  private hideUser(userId: string): void {
    this.filteredTableData = this.filteredTableData.filter((item) => item['id'] !== userId);
  }

  /**
   * Open user details popup.
   */
  openUserDetailsPopup(id: string): void {
    this.userDetailsComponent.openUserDetailsPopup(id);

    setTimeout(() => {
      const button = document.querySelector('#openUserDetailsButton') as HTMLElement | null;
      button?.click();
    }, 120);
  }

  /**
   * Open day details popup.
   */
  openDayDetailsPopup(id: string): void {
    this.dayDetailsComponent.openDetailsPopup(id);

    setTimeout(() => {
      const button = document.querySelector('#openDayDetailsButton') as HTMLElement | null;
      button?.click();
    }, 120);
  }
}
