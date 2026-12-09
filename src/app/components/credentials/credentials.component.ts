import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LocalStorageConstants, NavigationURLs, UIStrings } from '../../../utils/application-constants';
import { applyPasswordPattern } from '../../../utils/password-pattern';
import { TruncatePipe } from '../../common/truncate.pipe';
import { Credential } from '../../interfaces/credential';
import { CacheService } from '../../services/cache/cache.service';
import { ConfigurationService } from '../../services/configuration/configuration.service';
import { CredentialService } from '../../services/credential/credential.service';
import { LoaderService } from '../../services/loader/loader.service';
import { PrintService } from '../../services/print/print.service';
import { ToasterComponent } from '../shared/toaster/toaster.component';
@Component({
  selector: 'app-credentials',
  standalone: true,
  imports: [CommonModule, FormsModule, ToasterComponent, TruncatePipe],
  templateUrl: './credentials.component.html',
  styleUrls: ['../budget/budget.component.css'],
})
export class CredentialsComponent {
  @ViewChild(ToasterComponent) toaster!: ToasterComponent;

  credentials: Credential[] = [];
  filteredCredentials: Credential[] = [];
  userId = localStorage.getItem(LocalStorageConstants.USERID)?.toString() || '';
  model: Credential = {
    id: '',
    userId: this.userId,
    siteName: '',
    siteUrl: '',
    notes: '',
    userName: '',
    password: '',
  };
  newModel = this.model;
  isEdit = false;
  hidePassword: boolean = true;
  viewPassword: boolean = false;

  selectedId: string = '';
  searchText: string = '';
  private cacheKey = NavigationURLs.CREDENTIALS;

  constructor(
    private credentialService: CredentialService,
    private configService: ConfigurationService,
    private printService: PrintService,
    private loaderService: LoaderService,
    private cacheService: CacheService,
  ) {}

  ngOnInit(): void {
    this.loadCredentials();
  }
  toggleAllPassword() {
    this.hidePassword = !this.hidePassword;
  }
  printCredentials(): void {
    this.printService.printElement('print-credentials-print');
  }

  loadCredentials() {
    this.loaderService.showLoader(UIStrings.LOADERS.LOADING_CREDENTIAL);
    const cachedData = this.cacheService.get<any[]>(this.cacheKey);
    if (cachedData) {
      this.credentials = cachedData;
      this.filteredCredentials = cachedData;
      this.loaderService.hideLoader();
      return;
    }

    this.credentialService.getCredentialByUser().subscribe((res: any) => {
      res.data = res.data.map((a: any) => ({
        ...a,
        password: applyPasswordPattern(a.password ?? ''),
      }));
      this.credentials = res.data;
      this.filteredCredentials = res.data;
      this.loaderService.hideLoader();
      this.cacheService.set(this.cacheKey, res.data);
      this.loaderService.hideLoader();
    });
  }

  save(model: Credential) {
    if (!model.siteName || !model.siteUrl || !model.userName || !model.password) {
      this.toaster.showMessage('Please fill all required fields', 'error');
      return;
    }
    if (this.isEdit) {
      if (this.credentials.find((b) => b.id === model.id) == undefined) {
        this.toaster.showMessage('Credential entry not found for update', 'error');
        return;
      }
      this.credentialService.updateCredential(model).subscribe({
        next: (res: any) => {
          this.isEdit = false;
          this.toaster.showMessage('Credential entry updated successfully', 'success');
          this.loadCredentials();
          this.reset();
        },
        error: (err) => {
          console.error('Update failed', err);
        },
      });
    } else {
      if (this.credentials.find((b) => b.siteUrl === model.siteUrl && b.userName === model.userName) != undefined) {
        this.toaster.showMessage('Duplicate credential entry found', 'error');
        return;
      }
      model.id = null;
      this.credentialService.addCredential(model).subscribe({
        next: (res: any) => {
          this.toaster.showMessage('Credential entry added successfully', 'success');

          this.reset();
          this.loadCredentials();
        },
        error: (err) => {
          console.error('Add failed', err);
        },
      });
    }
  }

  edit(item: Credential) {
    this.newModel = { ...item };
    this.model = { ...item };
    this.isEdit = true;
    this.selectedId = this.model.id || '';
  }

  togglePassword(item: Credential) {
    this.model = { ...item };
    this.isEdit = false;
    if (this.selectedId === item.id) {
      this.viewPassword = !this.viewPassword;
    } else {
      this.selectedId = item.id || '';
      this.viewPassword = true;
    }
  }

  delete(id: string) {
    if (!confirm('Delete this entry?')) return;

    this.credentialService.deleteCredential(id).subscribe(() => {
      this.toaster.showMessage('Credential entry deleted successfully', 'success');
      this.loadCredentials();
    });
  }

  reset() {
    this.model = {
      id: '',
      siteName: '',
      siteUrl: '',
      notes: '',
      userName: '',
      password: '',
      userId: this.userId,
    };
    this.newModel = this.model;
    this.isEdit = false;
    this.selectedId = '';
  }

  search(textBox: any) {
    this.searchText = textBox?.target?.value?.toLowerCase();
    this.filteredCredentials = this.credentials.filter((item: any) => {
      const siteName = item.siteName?.toLowerCase().includes(this.searchText);
      const siteUrl = item.siteUrl?.toLowerCase().includes(this.searchText);
      const userName = item.userName?.toLowerCase().includes(this.searchText);
      const notes = item.notes?.toLowerCase().includes(this.searchText);
      return siteName || siteUrl || userName || notes;
    });
  }
}
