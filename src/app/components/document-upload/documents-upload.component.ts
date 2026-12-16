import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { DocumentService } from '../../services/document/document.service';

@Component({
  selector: 'app-documents-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './documents-upload.component.html',
  styleUrl: './documents-upload.component.css',
})
export class DocumentsUploadComponent {
  @ViewChild('fileInput')
  fileInput!: ElementRef<HTMLInputElement>;

  @Output()
  saved = new EventEmitter<void>();

  selectedFile: File | null = null;

  documentName = '';
  keywords = '';

  userId = '';

  isSaving = false;
  isDragging = false;

  constructor(private documentService: DocumentService) {}

  ngOnInit(): void {
    this.userId = localStorage.getItem('userId') || '';
  }

  // ---------------------------------------
  // File selection
  // ---------------------------------------

  triggerFileInput(): void {
    if (this.isSaving) return;

    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    const file = input.files?.[0];

    if (file) {
      this.setSelectedFile(file);
    }

    // Allows selecting the same file again.
    input.value = '';
  }

  private setSelectedFile(file: File): void {
    this.selectedFile = file;

    // Automatically populate document name.
    if (!this.documentName.trim()) {
      this.documentName = file.name.replace(/\.[^/.]+$/, '');
    }
  }

  // ---------------------------------------
  // Drag and Drop
  // ---------------------------------------

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    if (!this.isSaving) {
      this.isDragging = true;
    }
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    this.isDragging = false;

    if (this.isSaving) return;

    const file = event.dataTransfer?.files?.[0];

    if (file) {
      this.setSelectedFile(file);
    }
  }

  // ---------------------------------------
  // Remove selected file
  // ---------------------------------------

  removeSelectedFile(event?: Event): void {
    event?.stopPropagation();

    if (this.isSaving) return;

    this.selectedFile = null;
    this.documentName = '';
    this.keywords = '';

    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
  }

  // ---------------------------------------
  // File information
  // ---------------------------------------

  getFileExtension(): string {
    if (!this.selectedFile) return '';

    const extension = this.selectedFile.name.split('.').pop();

    return extension ? extension.toUpperCase() : 'FILE';
  }

  getFileIcon(): string {
    const extension = this.getFileExtension();

    const icons: Record<string, string> = {
      JPG: 'fa fa-file-image text-info',
      JPEG: 'fa fa-file-image text-info',
      PNG: 'fa fa-file-image text-info',
      GIF: 'fa fa-file-image text-info',
      WEBP: 'fa fa-file-image text-info',
      BMP: 'fa fa-file-image text-info',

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

  humanSize(bytes: number): string {
    if (!bytes) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];

    let index = 0;
    let value = bytes;

    while (value >= 1024 && index < units.length - 1) {
      value /= 1024;
      index++;
    }

    return `${value.toFixed(1)} ${units[index]}`;
  }

  // ---------------------------------------
  // Upload
  // ---------------------------------------

  async uploadFile(): Promise<void> {
    if (!this.selectedFile || this.isSaving) {
      return;
    }

    if (!this.userId) {
      return;
    }

    this.isSaving = true;

    try {
      const formData = new FormData();

      formData.append('file', this.selectedFile);
      formData.append('userId', this.userId);
      formData.append('documentName', this.documentName.trim());
      formData.append('keywords', this.keywords.trim());

      await firstValueFrom(this.documentService.uploadDocument(formData));

      this.closeModal();

      this.resetForm();

      this.saved.emit();
    } catch (error) {
      console.error('Error uploading document', error);
    } finally {
      this.isSaving = false;
    }
  }

  // ---------------------------------------
  // Modal
  // ---------------------------------------

  private closeModal(): void {
    const modalEl = document.getElementById('uploadModal');

    if (modalEl) {
      const bootstrap = (window as any).bootstrap;

      bootstrap?.Modal.getInstance(modalEl)?.hide();
    }
  }

  // ---------------------------------------
  // Reset
  // ---------------------------------------

  resetForm(): void {
    this.selectedFile = null;

    this.documentName = '';
    this.keywords = '';

    this.isDragging = false;

    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
  }
}
