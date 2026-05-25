import { animate, query, stagger, style, transition, trigger } from '@angular/animations';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AlbumCardComponent } from '../../components/album-card/album-card.component';
import { AlbumGridComponent } from '../../components/album-grid/album-grid.component';
import { AlbumListItem } from '../../models/album.interface';
import { DeezerService } from '../../services/deezer.service';

type ViewMode = 'cards' | 'table';

const GENRES = [
  { id: 132, label: 'Pop' },
  { id: 85, label: 'Rock' },
  { id: 152, label: 'Electronic' },
  { id: 116, label: 'Hip-hop' },
  { id: 113, label: 'Dance' },
  { id: 165, label: 'R&B' },
  { id: 106, label: 'Alternative' },
  { id: 129, label: 'Jazz' },
];

@Component({
  selector: 'app-albums-list',
  imports: [
    FormsModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatChipsModule,
    MatIconModule,
    MatProgressSpinnerModule,
    AlbumCardComponent,
    AlbumGridComponent,
  ],
  templateUrl: './albums-list.component.html',
  styleUrl: './albums-list.component.scss',
  animations: [
    trigger('listAnimation', [
      transition(':enter', [
        query(
          '.anim-item',
          [
            style({ opacity: 0, transform: 'translateY(20px)' }),
            stagger(60, [
              animate('400ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),
  ],
})
export class AlbumsListComponent implements OnInit {
  albums = signal<AlbumListItem[]>([]);
  loading = signal(true);
  viewMode = signal<ViewMode>('cards');
  searchTerm = signal('');
  readonly genres = GENRES;

  constructor(
    private deezer: DeezerService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const search = params['search'] as string | undefined;
      const genre = params['genero'] ? Number(params['genero']) : null;

      if (search) {
        this.searchTerm.set(search);
        this.loadSearch(search);
      } else if (genre) {
        this.loadByGenre(genre);
      } else {
        this.loadChart();
      }
    });
  }

  setViewMode(mode: ViewMode): void {
    this.viewMode.set(mode);
  }

  onSearch(): void {
    const term = this.searchTerm().trim();
    if (term) {
      this.router.navigate([], { queryParams: { search: term }, queryParamsHandling: 'merge' });
      this.loadSearch(term);
    } else {
      this.router.navigate([], { queryParams: {} });
      this.loadChart();
    }
  }

  filterByGenre(genreId: number): void {
    this.router.navigate([], { queryParams: { genero: genreId }, queryParamsHandling: 'merge' });
    this.loadByGenre(genreId);
  }

  sortRandom(): void {
    const shuffled = [...this.albums()].sort(() => Math.random() - 0.5);
    this.albums.set(shuffled);
  }

  private loadChart(): void {
    this.loading.set(true);
    this.deezer
      .getChartAlbums()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => {
          this.albums.set(data);
          this.enrichGenresAsync(data);
        },
        error: () => this.albums.set([]),
      });
  }

  private loadSearch(term: string): void {
    this.loading.set(true);
    this.deezer
      .searchAlbums(term)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => {
          this.albums.set(data);
          this.enrichGenresAsync(data);
        },
        error: () => this.albums.set([]),
      });
  }

  private loadByGenre(genreId: number): void {
    this.loading.set(true);
    this.deezer
      .getAlbumsByGenre(genreId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.albums.set(data),
        error: () => this.albums.set([]),
      });
  }

  private enrichGenresAsync(albums: AlbumListItem[]): void {
    albums.slice(0, 15).forEach((album, index) => {
      this.deezer.enrichAlbumGenre(album).subscribe((enriched) => {
        const current = [...this.albums()];
        const i = current.findIndex((a) => a.id === album.id);
        if (i >= 0) {
          current[i] = enriched;
          this.albums.set([...current]);
        }
      });
    });
  }
}
