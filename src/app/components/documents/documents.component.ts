import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription, firstValueFrom } from 'rxjs';

import { ActionConstant, ApplicationModules, UIStrings } from '../../../utils/application-constants';

import { DateUtils } from '../../../utils/date-utils';
import { SafeUrlPipe } from '../../common/safe-url.pipe';
import { TruncatePipe } from '../../common/truncate.pipe';

import { DocumentService } from '../../services/document/document.service';
import { GlobalService } from '../../services/global/global.service';
import { LoaderService } from '../../services/loader/loader.service';

import { DocumentsUploadComponent } from '../document-upload/documents-upload.component';
import { ToasterComponent } from '../shared/toaster/toaster.component';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeUrlPipe, TruncatePipe, DocumentsUploadComponent, ToasterComponent],
  templateUrl: './documents.component.html',
  styleUrl: './documents.component.css',
})
export class DocumentsComponent implements OnInit, OnDestroy {
  @ViewChild(ToasterComponent)
  toaster!: ToasterComponent;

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

  selectedDocument: any = null;

  previewUrl: string | null = null;
  previewFileName = '';
  previewContentType = '';
  previewType: 'image' | 'pdf' | 'other' = 'other';

  showPreview = false;

  ActionConstant = ActionConstant;
  DateUtils = DateUtils;

  constructor(
    private documentService: DocumentService,
    public globalService: GlobalService,
    private loaderService: LoaderService,
  ) {}

  async ngOnInit(): Promise<void> {
    this.userId = localStorage.getItem('userId') || '';

    await this.loadFirstDocument();

    this.reloadSubscription = this.globalService.reloadGrid$.subscribe((listName: string) => {
      if (listName === ApplicationModules.DOCUMENT) {
        this.resetDocumentList();
        this.loadFirstDocument();
      }
    });
  }

  // ---------------------------------------
  // Initial document loading
  // ---------------------------------------

  async loadFirstDocument(): Promise<void> {
    this.loading = true;

    this.loaderService.showLoader(UIStrings.LOADERS.LOADING_DOCUMENTS);

    try {
      const response: any = await firstValueFrom(this.documentService.getSingleDocument());

      const firstDocument = response?.data;

      this.documentList = firstDocument ? (Array.isArray(firstDocument) ? firstDocument : [firstDocument]) : [];

      this.hasMoreDocuments = this.documentList.length > 0;
      this.allDocumentsLoaded = false;

      this.applyFilter();
    } catch (error) {
      console.error('Error fetching first document', error);

      this.documentList = [];
      this.filteredDocumentList = [];
    } finally {
      this.loading = false;
      this.loaderService.hideLoader();
    }
  }

  // ---------------------------------------
  // Load all documents
  // ---------------------------------------

  async loadAllDocuments(): Promise<void> {
    if (this.loadingAllDocuments || this.allDocumentsLoaded) {
      return;
    }

    this.loadingAllDocuments = true;

    try {
      const response: any = await firstValueFrom(this.documentService.getDocumentList());

      this.documentList = response?.data ?? [];

      this.allDocumentsLoaded = true;
      this.hasMoreDocuments = false;

      this.applyFilter();
    } catch (error) {
      console.error('Error fetching documents', error);
    } finally {
      this.loadingAllDocuments = false;
    }
  }

  // ---------------------------------------
  // Reset document list
  // ---------------------------------------

  resetDocumentList(): void {
    this.documentList = [];
    this.filteredDocumentList = [];
    this.searchText = '';

    this.hasMoreDocuments = true;
    this.allDocumentsLoaded = false;
  }

  // ---------------------------------------
  // Search
  // ---------------------------------------

  applyFilter(): void {
    const searchValue = this.searchText?.trim().toLowerCase();

    if (!searchValue) {
      this.filteredDocumentList = [...this.documentList];
      return;
    }

    this.filteredDocumentList = this.documentList.filter(
      (doc: any) =>
        doc.uploadedFileName?.toLowerCase().includes(searchValue) ||
        doc.documentName?.toLowerCase().includes(searchValue) ||
        doc.keywords?.toLowerCase().includes(searchValue) ||
        this.getFileExtension(doc).toLowerCase().includes(searchValue),
    );
  }

  // ---------------------------------------
  // Upload
  // ---------------------------------------

  openUploadModal(): void {
    const modalEl = document.getElementById('uploadModal');

    if (modalEl) {
      const bootstrap = (window as any).bootstrap;

      bootstrap?.Modal.getOrCreateInstance(modalEl).show();
    }
  }

  onDocumentSaved(): void {
    this.resetDocumentList();
    this.loadFirstDocument();
  }

  // ---------------------------------------
  // File type identification
  // ---------------------------------------

  getFileExtension(doc: any): string {
    const fileName = doc?.uploadedFileName || doc?.fileName || '';

    const extension = fileName.split('.').pop();

    return extension && extension !== fileName ? extension.toUpperCase() : 'FILE';
  }

  isImage(doc: any): boolean {
    return ['JPG', 'JPEG', 'PNG', 'GIF', 'WEBP', 'BMP', 'SVG'].includes(this.getFileExtension(doc));
  }

  isPdf(doc: any): boolean {
    return this.getFileExtension(doc) === 'PDF';
  }

  getFileIcon(doc: any): string {
    const extension = this.getFileExtension(doc);

    const icons: Record<string, string> = {
      PDF: 'fa fa-file-pdf text-danger',
      DOC: 'fa fa-file-word text-primary',
      DOCX: 'fa fa-file-word text-primary',
      XLS: 'fa fa-file-excel text-success',
      XLSX: 'fa fa-file-excel text-success',
      CSV: 'fa fa-file-excel text-success',
      PPT: 'fa fa-file-powerpoint text-warning',
      PPTX: 'fa fa-file-powerpoint text-warning',
      TXT: 'fa fa-file-lines text-secondary',
      RTF: 'fa fa-file-lines text-secondary',
      ZIP: 'fa fa-file-zipper text-secondary',
    };

    return icons[extension] || 'fa fa-file text-secondary';
  }

  // ---------------------------------------
  // Preview
  // ---------------------------------------

  async openPreview(doc: any): Promise<void> {
    debugger;
    if (!doc?.id) return;

    this.selectedDocument = doc;
    this.previewFileName = doc.uploadedFileName;
    this.previewContentType = doc.contentType || '';

    const extension = this.getFileExtension(doc);

    this.previewType = this.isImage(doc) ? 'image' : this.isPdf(doc) ? 'pdf' : 'other';

    this.showPreview = true;

    if (this.previewType === 'other') {
      this.previewUrl = null;
      return;
    }

    try {
      const response: any = await firstValueFrom(this.documentService.getDownloadUrl(doc.id, doc.uploadedFileName));

      this.previewUrl = response?.data || null;

      if (!this.previewUrl) {
        this.toaster.showMessage('Unable to load document preview.', 'error');
      }
    } catch (error) {
      console.error('Error loading document preview', error);

      this.toaster.showMessage('Unable to load document preview.', 'error');

      this.closePreview();
    }
  }

  closePreview(): void {
    this.showPreview = false;
    this.previewUrl = null;
    this.previewFileName = '';
    this.previewContentType = '';
    this.selectedDocument = null;
  }

  // ---------------------------------------
  // Download
  // ---------------------------------------

  async download(doc: any): Promise<void> {
    if (!doc?.id) return;

    try {
      const response: any = await firstValueFrom(this.documentService.getDownloadUrl(doc.id, doc.uploadedFileName));

      const url = response?.data;

      if (!url) {
        this.toaster.showMessage('Unable to download document.', 'error');
        return;
      }

      this.triggerBrowserDownload(url, doc.uploadedFileName);
    } catch (error) {
      console.error('Error downloading document', error);

      this.toaster.showMessage('Unable to download document.', 'error');
    }
  }

  private triggerBrowserDownload(url: string, filename: string): void {
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = filename;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  // ---------------------------------------
  // Delete
  // ---------------------------------------

  deleteDocument(docId: any): void {
    if (!docId) return;

    if (!confirm('Are you sure you want to delete this document?')) {
      return;
    }

    this.docId = docId;

    this.handleConfirmResult(true);
  }

  handleConfirmResult(isConfirmed: boolean): void {
    if (!isConfirmed || !this.docId) return;

    this.documentService.deleteDocument(this.docId).subscribe({
      next: () => {
        this.toaster.showMessage('Document deleted successfully.', 'success');

        this.resetDocumentList();
        this.loadFirstDocument();
      },
      error: (error: any) => {
        console.error('Error deleting document', error);

        this.toaster.showMessage('Unable to delete document.', 'error');
      },
    });
  }

  // ---------------------------------------
  // Helpers
  // ---------------------------------------

  removeBlur(event: Event): void {
    const img = event.target as HTMLImageElement;

    img.classList.remove('blur-load');
  }

  humanSize(bytes: number): string {
    if (!bytes) return '-';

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
    this.closePreview();
  }
}
