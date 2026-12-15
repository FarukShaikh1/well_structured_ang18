import { Component } from '@angular/core';

import { API_URL } from '../../../utils/api-url';

@Component({
  selector: 'app-news-article',
  standalone: true,
  templateUrl: './news-article.component.html',
  styleUrls: ['./news-article.component.scss'],
  imports: [],
})
export class NewsArticleComponent {
  basePath = API_URL.ATTACHMENT;

  async ngOnInit() {}
  removeBlur(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.classList.remove('blur-load');
  }
}
