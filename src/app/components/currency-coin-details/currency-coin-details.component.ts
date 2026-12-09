import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnDestroy, Renderer2, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import Cropper from 'cropperjs';
import { finalize, switchMap } from 'rxjs';

import { API_URL } from '../../../utils/api-url';
import { ActionConstant, ApplicationModules, DdlConfig, NavigationURLs } from '../../../utils/application-constants';
import { CoinNoteCollectionRequest } from '../../interfaces/coin-note-collection-request';
import { AssetService } from '../../services/asset/asset.service';
import { CurrencyCoinService } from '../../services/currency-coin/currency-coin.service';
import { GlobalService } from '../../services/global/global.service';
import { LoaderService } from '../../services/loader/loader.service';
import { LocalStorageService } from '../../services/local-storage/local-storage.service';
import { ToasterComponent } from '../shared/toaster/toaster.component';

@Component({
  selector: 'app-currency-details',
  standalone: true,
  imports: [ReactiveFormsModule, ToasterComponent, CommonModule],
  templateUrl: './currency-coin-details.component.html',
  styleUrls: ['./currency-coin-details.component.scss'],
})
export class CurrencyCoinDetailsComponent implements OnDestroy {
  @ViewChild(ToasterComponent) toaster!: ToasterComponent;
  @ViewChild('cropImage') imageElement!: ElementRef<HTMLImageElement>;
  @ViewChild('dropFileInput') dropFileInput!: ElementRef<HTMLInputElement>;

  currencyCoinDetailsForm: FormGroup;

  countryList: any;
  currencyTypeList: any;
  currencyCoinDetails: any;

  selectedImage: string | ArrayBuffer | null = null;
  selectedImageFile: File | null = null;
  croppedImage: string | null = null;
  originalImageData: string | ArrayBuffer | null = null;
  originalFileName = '';

  cropper?: Cropper;

  showPreview = false;
  isSaving = false;
  editable = false;

  coinNoteCollectionRequest: CoinNoteCollectionRequest = {};

  ActionConstant = ActionConstant;

  constructor(
    private formBuilder: FormBuilder,
    private currencyCoinService: CurrencyCoinService,
    private localStorageService: LocalStorageService,
    private loaderService: LoaderService,
    public globalService: GlobalService,
    private renderer: Renderer2,
    private assetService: AssetService,
  ) {
    this.currencyCoinDetailsForm = this.formBuilder.group({
      collectionCoinId: [''],
      coinNoteName: ['', Validators.required],
      collectionCoinType: [null, Validators.required],
      countryId: [0, Validators.required],
      address: [''],
      assetId: [null],
      picture: [null],
      coinWeightInGrams: [0],
      actualValue: [0],
      indianValue: [0],
      printedYear: [null],
      speciality: [''],
      diameterOfCoin: [0],
      lengthOfNote: [0],
      breadthOfNote: [0],
      description: [''],
      extractedText: [''],
      generatedDescription: [''],
      metalsUsed: [''],
      isVerified: [false],
      isEditable: [false],
    });
  }

  // -------------------- Popup --------------------

  openDetailsPopup(currencyCoinId: string): void {
    this.loaderService.showLoader();

    this.currencyTypeList = this.localStorageService.getCommonListItems(DdlConfig.COIN_TYPES);
    this.countryList = this.localStorageService.getCountryList();

    this.currencyCoinDetailsForm.reset();
    this.resetImageState();

    const modal = document.getElementById('detailsPopup');

    if (modal) {
      modal.style.display = 'block';
    }

    if (currencyCoinId) {
      this.getCurrencyCoinDetails(currencyCoinId);
    } else {
      this.loaderService.hideLoader();
    }
  }

  closePopup(): void {
    const modal = document.getElementById('detailsPopup');

    if (modal) {
      this.renderer.setStyle(modal, 'display', 'none');
    }

    this.currencyCoinDetailsForm.reset();
    this.resetImageState();
    this.editable = false;
  }

  private resetImageState(): void {
    this.destroyCropper();

    if (this.croppedImage?.startsWith('blob:')) {
      URL.revokeObjectURL(this.croppedImage);
    }

    this.selectedImage = null;
    this.selectedImageFile = null;
    this.croppedImage = null;
    this.originalImageData = null;
    this.originalFileName = '';
    this.showPreview = false;

    if (this.dropFileInput?.nativeElement) {
      this.dropFileInput.nativeElement.value = '';
    }
  }

  // -------------------- Get Details --------------------

  getCurrencyCoinDetails(collectionCoinId: string): void {
    this.currencyCoinService.getCurrencyCoinDetails(collectionCoinId).subscribe({
      next: (res: any) => {
        this.currencyCoinDetails = res.data;
        this.patchValues(res.data);

        if (res.data?.assetId) {
          this.getAssetDetails(res.data.assetId);
        } else {
          this.loaderService.hideLoader();
        }
      },
      error: () => {
        this.loaderService.hideLoader();
        this.closePopup();
      },
    });
  }

  getAssetDetails(assetId: string): void {
    this.assetService
      .getAssetDetails(assetId)
      .pipe(finalize(() => this.loaderService.hideLoader()))
      .subscribe({
        next: (res: any) => {
          this.selectedImage = res.data.originalPath;
          this.croppedImage = res.data.originalPath;
          this.originalImageData = res.data.originalPath;
          this.showPreview = true;
        },
        error: () => {
          this.showPreview = false;
          this.closePopup();
        },
      });
  }

  patchValues(data: any): void {
    if (!data) return;

    this.currencyCoinDetailsForm.patchValue({
      collectionCoinId: data.id,
      collectionCoinType: data.collectionCurrencyTypeId,
      coinNoteName: data.coinNoteName,
      countryId: data.countryId,
      coinWeightInGrams: data.coinWeightInGrams,
      actualValue: data.actualValue,
      indianValue: data.indianValue,
      printedYear: data.printedYear,
      speciality: data.speciality,
      diameterOfCoin: data.diameterOfCoin,
      lengthOfNote: data.lengthOfNote,
      breadthOfNote: data.breadthOfNote,
      description: data.description,
      extractedText: data.extractedText,
      generatedDescription: data.generatedDescription,
      metalsUsed: data.metalsUsed,
      picture: data.image,
      assetId: data.assetId,
      isVerified: data.isVerified,
      isEditable: data.isEditable,
    });
  }

  // -------------------- Save Details --------------------

  submitCurrencyCoinDetails(): void {
    this.globalService.trimAllFields(this.currencyCoinDetailsForm);

    if (this.currencyCoinDetailsForm.invalid) {
      this.currencyCoinDetailsForm.markAllAsTouched();
      this.toaster.showMessage('Please fill all required fields.', 'error');
      return;
    }

    this.isSaving = true;
    this.loaderService.showLoader();

    const { collectionCoinId, collectionCoinType, address, picture, isVerified, isEditable, ...details } = this.currencyCoinDetailsForm.getRawValue();

    this.coinNoteCollectionRequest = {
      ...details,
      id: collectionCoinId,
      collectionCoinTypeId: collectionCoinType,
    };

    const saveRequest$ = this.selectedImageFile
      ? this.uploadSelectedImage().pipe(
          switchMap((res: any) => {
            const assetId = this.currencyCoinDetailsForm.get('assetId')?.value || res.data;

            this.currencyCoinDetailsForm.patchValue({ assetId });
            this.coinNoteCollectionRequest.assetId = assetId;

            return this.saveCurrencyCoinDetailsRequest();
          }),
        )
      : this.saveCurrencyCoinDetailsRequest();

    saveRequest$
      .pipe(
        finalize(() => {
          this.isSaving = false;
          this.loaderService.hideLoader();
        }),
      )
      .subscribe({
        next: () => {
          this.toaster.showMessage('Record Updated Successfully.', 'success');

          this.closePopup();

          localStorage.removeItem(NavigationURLs.CURRENCY_LIST);
          localStorage.removeItem(NavigationURLs.CURRENCY_SUMMARY);

          this.globalService.triggerGridReload(ApplicationModules.COIN_NOTE_COLLECTION);
        },
        error: (error: any) => {
          this.toaster.showMessage(error?.message || 'Error in saving data.', 'error');
        },
      });
  }

  private uploadSelectedImage() {
    const formData = new FormData();
    formData.append('file', this.selectedImageFile!);

    return this.assetService.uploadImage(this.currencyCoinDetailsForm.get('assetId')?.value, API_URL.COLLECTIONCOINS, formData);
  }

  private saveCurrencyCoinDetailsRequest() {
    return this.coinNoteCollectionRequest.id
      ? this.currencyCoinService.updateCurrencyCoin(this.coinNoteCollectionRequest)
      : this.currencyCoinService.addCurrencyCoin(this.coinNoteCollectionRequest);
  }

  // -------------------- Download Image --------------------

  DownloadImage(): void {
    if (!this.selectedImage) return;

    const link = document.createElement('a');
    link.href = this.selectedImage.toString();
    link.download = 'image.png';
    link.click();
  }

  // -------------------- Image Selection --------------------

  triggerFileInput(): void {
    if (!this.selectedImage) {
      this.dropFileInput.nativeElement.click();
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.loadImageFile(file);
    }

    // Allows selecting the same image again.
    input.value = '';
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();

    const file = event.dataTransfer?.files?.[0];

    if (file) {
      this.loadImageFile(file);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  private loadImageFile(file: File): void {
    if (!file.type.startsWith('image/')) {
      this.toaster.showMessage('Please select a valid image.', 'error');
      return;
    }

    this.destroyCropper();

    this.editable = true;
    this.originalFileName = file.name;
    this.selectedImageFile = file;

    const reader = new FileReader();

    reader.onload = () => {
      this.selectedImage = reader.result;
      this.originalImageData = reader.result;
      this.showPreview = false;

      setTimeout(() => this.initCropper(), 200);
    };

    reader.onerror = () => {
      this.toaster.showMessage('Unable to read the selected image.', 'error');
    };

    reader.readAsDataURL(file);
  }

  // -------------------- Image Cropping --------------------

  private initCropper(): void {
    this.destroyCropper();

    if (!this.imageElement?.nativeElement) return;

    this.cropper = new Cropper(this.imageElement.nativeElement, {
      viewMode: 1,
      autoCropArea: 1,
      movable: true,
      zoomable: true,
      scalable: true,
      responsive: true,
    });
  }

  onCropDone(): void {
    if (!this.cropper) return;

    const canvas = this.cropper.getCroppedCanvas();

    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (!blob) return;

      this.selectedImageFile = new File([blob], this.originalFileName, {
        type: 'image/png',
      });

      if (this.croppedImage?.startsWith('blob:')) {
        URL.revokeObjectURL(this.croppedImage);
      }

      this.croppedImage = URL.createObjectURL(blob);
      this.selectedImage = this.croppedImage;
      this.showPreview = true;

      this.destroyCropper();
    }, 'image/png');
  }

  editImage(): void {
    if (!this.originalImageData) return;

    this.selectedImage = this.originalImageData;
    this.showPreview = false;

    setTimeout(() => this.initCropper(), 200);
  }

  private destroyCropper(): void {
    if (this.cropper) {
      this.cropper.destroy();
      this.cropper = undefined;
    }
  }

  ngOnDestroy(): void {
    this.resetImageState();
  }
}
