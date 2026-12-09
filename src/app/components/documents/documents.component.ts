import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription, firstValueFrom } from 'rxjs';

import { ActionConstant, ApplicationModules, NavigationURLs, UIStrings } from '../../../utils/application-constants';

import { DateUtils } from '../../../utils/date-utils';
import { SafeUrlPipe } from '../../common/safe-url.pipe';
import { TruncatePipe } from '../../common/truncate.pipe';

import { DocumentService } from '../../services/document/document.service';
import { GlobalService } from '../../services/global/global.service';
import { LoaderService } from '../../services/loader/loader.service';

import { DocumentsUploadComponent } from '../document-upload/documents-upload.component';
import { ConfirmationDialogComponent } from '../shared/confirmation-dialog/confirmation-dialog.component';
import { SiteUnderDevelopmentComponent } from '../shared/site-under-development/site-under-development.component';
import { ToasterComponent } from '../shared/toaster/toaster.component';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SafeUrlPipe,
    DocumentsUploadComponent,
    TruncatePipe,
    ConfirmationDialogComponent,
    ToasterComponent,
    SiteUnderDevelopmentComponent,
  ],
  templateUrl: './documents.component.html',
  styleUrl: './documents.component.css',
})
export class DocumentsComponent implements OnInit, OnDestroy {
  @ViewChild(DocumentsUploadComponent)
  uploadComponent!: DocumentsUploadComponent;

  @ViewChild(ToasterComponent)
  toaster!: ToasterComponent;

  @ViewChild(ConfirmationDialogComponent, { static: false })
  confirmationDialog!: ConfirmationDialogComponent;

  private reloadSubscription?: Subscription;

  docId: any;
  userId = '';

  documentList: any[] = [];
  filteredDocumentList: any[] = [];

  searchText = '';

  loading = false;
  loadingAllDocuments = false;

  hasMoreDocuments = true;
  allDocumentsLoaded = false;

  selectedFile: File | null = null;
  selectedDocument: any = null;

  ActionConstant = ActionConstant;

  previewUrl: string | null = null;
  previewFileName = '';
  previewContentType = '';
  showPreview = false;

  DateUtils = DateUtils;

  constructor(
    private documentService: DocumentService,
    public globalService: GlobalService,
    private router: Router,
    private loaderService: LoaderService,
  ) {}

  async ngOnInit(): Promise<void> {
    this.userId = localStorage.getItem('userId') || '';

    // Load only the first document initially.
    await this.loadFirstDocument();

    // Reload the first document when the document module is refreshed.
    this.reloadSubscription = this.globalService.reloadGrid$.subscribe((listName: string) => {
      if (listName === ApplicationModules.DOCUMENT) {
        this.resetDocumentList();
        this.loadFirstDocument();
      }
    });
  }

  /**
   * Loads only the first document during initial page loading.
   */
  async loadFirstDocument(): Promise<void> {
    this.loading = true;
    this.loaderService.showLoader(UIStrings.LOADERS.LOADING_DOCUMENTS);

    try {
      const response: any = await firstValueFrom(this.documentService.getSingleDocument());
      const firstDocument = response?.data;

      this.documentList = firstDocument ? firstDocument : [];
      this.filteredDocumentList = this.documentList;
      console.log('this.filteredDocumentList : ', this.filteredDocumentList);

      this.applyFilter();

      this.hasMoreDocuments = !!firstDocument;
      this.allDocumentsLoaded = false;
    } catch (error) {
      console.error('Error fetching first document', error);
      this.documentList = [];
      this.filteredDocumentList = [];
    } finally {
      this.loading = false;
      this.loaderService.hideLoader();
    }
  }

  /**
   * Loads all documents only when the user clicks the button.
   */
  async loadAllDocuments(): Promise<void> {
    if (this.loadingAllDocuments || this.allDocumentsLoaded) {
      return;
    }

    this.loadingAllDocuments = true;

    try {
      const response: any = await firstValueFrom(this.documentService.getDocumentList());

      const documents = response?.data ?? [];

      // Assumption: getAllDocuments() returns ALL documents,
      // including the first document.
      this.documentList = documents;

      this.allDocumentsLoaded = true;
      this.hasMoreDocuments = false;

      this.applyFilter();
    } catch (error) {
      console.error('Error fetching all documents', error);
    } finally {
      this.loadingAllDocuments = false;
    }
  }

  /**
   * Resets the list when documents are uploaded or deleted.
   */
  resetDocumentList(): void {
    this.documentList = [];
    this.filteredDocumentList = [];
    this.searchText = '';

    this.hasMoreDocuments = true;
    this.allDocumentsLoaded = false;
  }

  applyFilter(): void {
    if (!this.searchText?.trim()) {
      this.filteredDocumentList = [...this.documentList];
      return;
    }

    const searchValue = this.searchText.toLowerCase().trim();

    this.filteredDocumentList = this.documentList.filter(
      (doc: any) =>
        doc.uploadedFileName?.toLowerCase().includes(searchValue) ||
        doc.documentName?.toLowerCase().includes(searchValue) ||
        doc.keywords?.toLowerCase().includes(searchValue),
    );
  }

  onSearchEnter(): void {
    this.applyFilter();
  }

  openNewDocument(): void {
    this.selectedDocument = null;
  }

  editDocument(doc: any): void {
    this.selectedDocument = { ...doc };
  }

  onDocumentSaved(): void {
    this.resetDocumentList();
    this.loadFirstDocument();
  }

  async openPreview(doc: any): Promise<void> {
    this.router.navigate([NavigationURLs.UNDER_DEVELOPMENT]);
  }

  async download(doc: any): Promise<void> {
    this.documentService.getDownloadUrl(doc.id, doc.uploadedFileName).subscribe({
      next: (response: any) => {
        const url = response.data;
        this.triggerBrowserDownload(url, doc.uploadedFileName);
      },
      error: (error: any) => {
        console.error('Error fetching download URL', error);
      },
    });
  }

  deleteDocument(docId: any): void {
    if (!docId) {
      return;
    }

    this.docId = docId;

    if (!confirm('Delete this entry?')) {
      return;
    }

    this.handleConfirmResult(true);
  }

  handleConfirmResult(isConfirmed: boolean): void {
    if (!isConfirmed) {
      return;
    }

    this.documentService.deleteDocument(this.docId).subscribe({
      next: () => {
        this.toaster.showMessage('Record Deleted Successfully.', 'success');

        this.resetDocumentList();
        this.loadFirstDocument();
      },
      error: (error: any) => {
        console.error('Error deleting document', error);
      },
    });
  }

  private triggerBrowserDownload(url: string, filename: string): void {
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = filename;
    anchor.target = '_blank';

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  closePreview(): void {
    this.showPreview = false;
    this.previewUrl = null;
  }

  removeBlur(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.classList.remove('blur-load');
  }

  humanSize(bytes: number): string {
    if (!bytes) {
      return '-';
    }

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];

    let index = 0;
    let value = bytes;

    while (value >= 1024 && index < units.length - 1) {
      value /= 1024;
      index++;
    }

    return `${value.toFixed(1)} ${units[index]}`;
  }

  ngOnDestroy(): void {
    this.reloadSubscription?.unsubscribe();
  }
}
