import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, of, Subject } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { CellComponent } from 'tabulator-tables';
import { API_URL } from '../../../utils/api-url';
import { DBConstants, DdlConfig, LocalStorageConstants, NavigationURLs, UserConfig } from '../../../utils/application-constants';
import { ModulePermission } from '../../interfaces/module-permission';
import { ModuleResponse } from '../../interfaces/module-response';
import { ConfigurationService } from '../configuration/configuration.service';
import { FamilyService } from '../family/family.service';
import { LocalStorageService } from '../local-storage/local-storage.service';
import { PermissionService } from '../permission/permission.service';
import { RoleService } from '../role/role.service';

@Injectable({
  providedIn: 'root',
})
export class GlobalService {
  constructor(
    private http: HttpClient,
    private localStorageService: LocalStorageService,
    private configurationService: ConfigurationService,
    private roleService: RoleService,
    private familyService: FamilyService,
    private permissionService: PermissionService,
    private router: Router,
  ) {}

  private reloadComponentSubject = new Subject<void>();
  private reloadBannerOnSubject = new Subject<void>();

  private reloadGridSubject = new Subject<string>();
  private applyFilterSubject = new Subject<string>();

  reloadGrid$ = this.reloadGridSubject.asObservable();
  refreshList$ = this.applyFilterSubject.asObservable();
  reloadBanner$ = this.reloadBannerOnSubject.asObservable();

  getModulePermission(moduleName: string): ModulePermission {
    return this.permissionService.getModulePermission(moduleName);
  }

  hasPermission(moduleName: string, permission: keyof ModulePermission): boolean {
    return this.permissionService.hasPermission(moduleName, permission);
  }

  triggerGridReload(moduleName: string) {
    this.reloadGridSubject.next(moduleName);
  }

  triggerApplyFilter(moduleName: string) {
    this.applyFilterSubject.next(moduleName);
  }

  getReloadObservable() {
    return this.reloadComponentSubject.asObservable();
  }

  reloadComponent() {
    this.reloadComponentSubject.next();
  }

  reloadBanner() {
    this.reloadBannerOnSubject.next();
  }

  roleBasedNavigation(router: Router) {
    this.navigate(NavigationURLs.HOME, router);
  }

  navigate(url: string, router: Router) {
    router.navigate([url]);
  }

  getUserPermissionData(): Observable<boolean> {
    return this.roleService.getPermission('').pipe(
      map((result) => {
        if (result.success) {
          this.localStorageService.setUserPermission(result.data);
          if (result.data.length > 0) {
            const user = this.localStorageService.getLoggedInUserData();
            // user.role = result.roleName;
            localStorage.setItem('user', JSON.stringify(user));
            return true;
          }
        }
        return false;
      }),
      catchError((error: any) => {
        console.error('Error fetching role data', error?.message);
        return of(false);
      }),
    );

    // return this.roleService.getPermission("").pipe(
    //   map((result) => {
    //     if (result.success) {
    //       this.localStorageService.setUserPermission(result.data);
    //       if (result.data.length > 0) {
    //         const user = this.localStorageService.getLoggedInUserData();
    //         // user.role = result.roleName;
    //         localStorage.setItem("user", JSON.stringify(user));
    //         return true;
    //       }
    //     }
    //     return false;
    //   }),
    //   catchError((error: any) => {
    //     console.error("Error fetching role data", error?.message);
    //     return of(false);
    //   })
    // );
  }

  getCurrentRoute(): string {
    const tree = this.router.parseUrl(this.router.url);
    return (
      tree.root.children['primary']?.segments
        .map((it) => it.path)
        ?.join('/')
        ?.toLowerCase() || ''
    );
  }

  getConfigList(config: string) {
    return this.localStorageService.getConfigList(config);
  }

  AccessibleModuleList(): ModuleResponse[] {
    const permissions = this.localStorageService.getUserPermission();
    return permissions
      .filter((m: any) => m.view === true)
      .map((m: any) => ({
        moduleName: m.moduleName,
        route: m.route,
        isVisible: true,
        displayOrder: m.displayOrder ?? 0,
        iconClass: m.iconClass || '',
      }));
  }

  isPermitted(roles: string[]) {
    const user = this.localStorageService.getLoggedInUserData();
    const loggedInUserRole = user?.role;
    if (roles.includes(loggedInUserRole)) {
      return true;
    }
    return false;
  }

  formatMessage(message: string, ...values: any[]): string {
    return message.replace(/{(\d+)}/g, (match, index) => values[index] || '');
  }

  uniqueNameValidator(clientNames: string[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const name = control.value?.trim().toLowerCase();
      const isDuplicate = clientNames.some((existingName) => existingName.toLowerCase() === name);
      return isDuplicate ? { nameExists: true } : null;
    };
  }

  getCommonListItems(commonListId: String) {
    const params = new HttpParams().set('commonListId', commonListId.toString());
    return this.http.get(API_URL.GET_COMMON_LIST_ITEMS + commonListId.toString());
  }

  getCountryList() {
    return this.http.get(API_URL.GET_COUNTRY_LIST);
  }

  trimAllFields(form: any) {
    Object.keys(form?.controls).forEach((key) => {
      const control = form?.get(key);
      if (key !== 'picture' && control && typeof control.value === 'string') {
        control.setValue(control.value.trim());
      }
    });
  }

  validateAmount(event: KeyboardEvent) {
    const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];
    const input = event.key;

    // Allow control/navigation keys
    if (allowedKeys.includes(input)) {
      return;
    }

    // Allow digits and one dot
    const currentValue = (event.target as HTMLInputElement).value;
    if (!/^[0-9.]$/.test(input) || (input === '.' && currentValue.includes('.'))) {
      event.preventDefault();
    }
  }

  hidebuttonFormatter(cell: CellComponent) {
    return `<button class="action-buttons" title="Hide"><i class="bi bi-dash-lg btn-link"></i></button>`;
  }

  statusFormatter(cell: CellComponent) {
    const columnName = cell.getColumn().getField();
    const userData = cell.getRow().getData();
    const columnValue = userData[columnName];
    if (columnValue) {
      return '<span class="status-active">Active</span>';
    } else {
      return '<span class="status-disabled">Inactive</span>';
    }
  }

  isLockedFormatter(cell: CellComponent) {
    const columnName = cell.getColumn().getField();
    const userData = cell.getRow().getData();
    const columnValue = userData[columnName];
    if (columnValue) {
      return '<span class="status-disabled">Locked</span>';
    } else {
      return '<span class="status-active">Active</span>';
    }
  }

  showGlobalDropdownMenu(button: HTMLElement, menuOptions: any) {
    const oldMenu = document.getElementById('globalDropdownMenu');
    if (oldMenu) oldMenu.remove();
    const menu = document.createElement('ul');
    menu.className = 'dropdown-menu show options-menu';
    menu.id = 'globalDropdownMenu';
    menu.style.position = 'absolute';
    menu.style.zIndex = '9999';
    menuOptions.forEach((option: any) => {
      if (!option?.label?.trim()) return;

      const menuItem = document.createElement('li');
      menuItem.innerHTML = `${option.label}`;
      menuItem.addEventListener('click', (event) => {
        event.preventDefault();
        option.action();
        menu.remove();
      });
      menu.appendChild(menuItem);
    });
    const rect = button.getBoundingClientRect();
    menu.style.top = `${rect.bottom + window.scrollY}px`;
    menu.style.left = `${rect.left + window.scrollX - 70}px`;
    if (!menu.children.length) return;
    document.body.appendChild(menu);
  }

  threeDotsFormatter(cell: CellComponent) {
    const rowData = cell.getRow().getData();
    const rowId = rowData['id'];
    return `
        <div class="dropdown" style="position: relative;">
          <button class="btn btn-link OPTIONS_MENU_THREE_DOTS action-buttons p-0" type="button" data-row-id="${rowId}">
            <i class="bi bi-three-dots"></i>
          </button>
          <ul class="dropdown-menu dropdown-menu-end options-menu" id="dropdownMenuItems${rowId}"></ul>
        </div>`;
  }

  optionDotsFormatter(cell: CellComponent) {
    const rowData = cell.getRow().getData();
    const rowId = rowData['transactionGroupId'];
    return `
        <div class="dropdown" style="position: relative;">
          <button class="btn btn-link OPTIONS_MENU_THREE_DOTS action-buttons p-0" type="button" data-row-id="${rowId}">
            <i class="bi bi-three-dots"></i>
          </button>
          <ul class="dropdown-menu dropdown-menu-end options-menu" id="dropdownMenuItems${rowId}"></ul>
        </div>`;
  }

  thumbnailFormatter(cell: CellComponent) {
    const rowData = cell.getRow().getData();
    let thumbnailPath = rowData['thumbnailPath'];
    if (thumbnailPath) {
      thumbnailPath = API_URL.ATTACHMENT + thumbnailPath;
      return `
      <div class="thumbnail-wrapper">
        <img src="${thumbnailPath}" class="thumbnail-img" />
      </div>`;
    }
    const imagePath = rowData['imagePath'];
    if (imagePath) {
      return `
      <div class="thumbnail-wrapper">
        <i class="bi bi-person-circle fs-3" style="color: var(--theme-primary);"></i>
      </div>`;
    }
    return '';
  }

  blobThumbnailFormatter(cell: CellComponent) {
    const rowData = cell.getRow().getData();
    let thumbnailPath = rowData['thumbnailPathSasUrl'];
    if (thumbnailPath) {
      return `
      <div class="thumbnail-wrapper">
        <img src="${thumbnailPath}" class="thumbnail-img" />
      </div>`;
    }
    const imagePath = rowData['imagePath'];
    if (imagePath) {
      return `
      <div class="thumbnail-wrapper">
        <i class="bi bi-person-circle fs-3" style="color: var(--theme-primary);"></i>
      </div>`;
    }
    return '';
  }
  isValidGuid(value: string) {
    const guidPattern = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
    return guidPattern.test(value);
  }

  isEmptyGuid(value: string) {
    const guidPattern = /^[0]{8}-[0]{4}-[0]{4}-[0]{4}-[0]{12}$/;
    return guidPattern.test(value);
  }

  public setValuesInLocalStorage() {
    const userString = localStorage.getItem(LocalStorageConstants.USER);
    let userId = localStorage.getItem(LocalStorageConstants.USERID)?.toString() || '';
    let user = null;
    if (userString) {
      user = JSON.parse(userString);
    }
    if (userId == '' || userId == 'undefined') {
      userId = user?.id ?? user?.userId ?? '';
    }

    localStorage.setItem(LocalStorageConstants.USERID, userId);
    // this.setConfigValuesInLocalStorage(userId);
    this.setCountryListToLocalStorage();
    this.setCommonListItemsToLocalStorage(DBConstants.COINTYPE, DdlConfig.COIN_TYPES);
    this.setCommonListItemsToLocalStorage(DBConstants.MONTH, DdlConfig.MONTHS);
  }

  public setConfigValuesInLocalStorage() {
    const userString = localStorage.getItem(LocalStorageConstants.USER);
    let userId = localStorage.getItem(LocalStorageConstants.USERID)?.toString() || '';
    let user = null;
    if (userString) {
      user = JSON.parse(userString);
    }
    if (userId == '' || userId == 'undefined') {
      userId = user?.id ?? user?.userId ?? '';
    }

    this.setConfigToLocalStorage(userId, UserConfig.ACCOUNT, DdlConfig.ACCOUNTS);
    this.setConfigToLocalStorage(userId, UserConfig.RELATION, DdlConfig.RELATIONS);
    this.setConfigToLocalStorage(userId, UserConfig.OCCASION_TYPE, DdlConfig.OCCASION_TYPES);
    this.setConfigToLocalStorage(userId, UserConfig.TRANSACTION_CATEGORY, DdlConfig.TRANSACTION_CATEGORY);
  }

  public setFamilyInLocalStorage() {
    const userString = localStorage.getItem(LocalStorageConstants.USER);
    let userId = localStorage.getItem(LocalStorageConstants.USERID)?.toString() || '';
    let user = null;
    if (userString) {
      user = JSON.parse(userString);
    }
    if (userId == '' || userId == 'undefined') {
      userId = user?.id ?? user?.userId ?? '';
    }
    if (user?.firstName) {
      this.setFamilyToLocalStorage(user?.firstName);
    }
  }

  setFamilyToLocalStorage(text: string) {
    this.familyService.searchPersons(text.trim()).subscribe({
      next: (res: any) => {
        const id = res?.data[0]?.personId;

        this.familyService.getGraph(id, 20).subscribe({
          next: (result: any) => {
            localStorage.setItem('FamilyGraph', JSON.stringify(result.data));
          },
          error: (error: any) => {
            console.error('Error fetching family graph', error);
          },
        });
      },
      error: () => {
        localStorage.setItem('FamilyGraph', JSON.stringify([]));
      },
    });
  }

  setConfigToLocalStorage(id: string, config: string, DdlConfig: string) {
    this.configurationService.getActiveConfigList(id, config).subscribe({
      next: (result: any) => {
        localStorage.setItem(DdlConfig, JSON.stringify(result.data));
      },
      error: (error: any) => {
        console.error('Error fetching user list', error);
      },
    });
  }

  setCountryListToLocalStorage() {
    this.getCountryList().subscribe({
      next: (result: any) => {
        this.localStorageService.setCountryList(result.data);
      },
      error: (error: any) => {
        console.error('Error fetching user list', error);
      },
    });
  }

  setCommonListItemsToLocalStorage(id: string, key: string) {
    this.getCommonListItems(id).subscribe({
      next: (result: any) => {
        console.log('result : ', result);
        this.localStorageService.setCommonListItems(key, result.data);
      },
      error: (error: any) => {
        console.error('Error fetching user list', error);
      },
    });
  }

  removeTransactionGridFromLocalStorage() {
    localStorage.removeItem(NavigationURLs.TRANSACTION_LIST);
    localStorage.removeItem(NavigationURLs.TRANSACTION_LIST + '_col');

    localStorage.removeItem(NavigationURLs.TRANSACTION_SUMMARY_LIST);
    localStorage.removeItem(NavigationURLs.TRANSACTION_SUMMARY_LIST + '_col');

    localStorage.removeItem(NavigationURLs.TRANSACTION_REPORT);
    localStorage.removeItem(NavigationURLs.TRANSACTION_REPORT + '_col');

    localStorage.removeItem(NavigationURLs.TRANSACTION_BALANCE_LIST);
    localStorage.removeItem(NavigationURLs.TRANSACTION_BALANCE_LIST + '_col');
  }
}
