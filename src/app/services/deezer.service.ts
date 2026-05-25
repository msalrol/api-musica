import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AlbumDetail,
  AlbumListItem,
  AlbumMetadataNode,
  DeezerAlbumResponse,
  DeezerChartResponse,
  DeezerSearchResponse,
} from '../models/album.interface';

@Injectable({ providedIn: 'root' })
export class DeezerService {
  /** Proxy en dev (ng serve) y en despliegues con reverse proxy → evita CORS */
  private readonly api = environment.deezerApiUrl;

  constructor(private http: HttpClient) {}

  getChartAlbums(limit = 130): Observable<AlbumListItem[]> {
    return this.http
      .get<DeezerChartResponse>(`${this.api}/chart/0/albums`, {
        params: { limit: String(limit) },
      })
      .pipe(map((res) => res.data.map((a) => this.enrichListItem(a))));
  }

  searchAlbums(query: string): Observable<AlbumListItem[]> {
    return this.http
      .get<DeezerSearchResponse>(`${this.api}/search`, {
        params: { q: query, limit: '50' },
      })
      .pipe(
        map((res) => {
          const mapById = new Map<number, AlbumListItem>();
          res.data.forEach((item) => {
            if (item.album) {
              const album: AlbumListItem = {
                ...item.album,
                artist: item.artist ?? item.album.artist,
                cover_xl: item.album.cover_xl ?? item.cover_xl ?? '',
              };
              mapById.set(album.id, this.enrichListItem(album));
            }
          });
          return Array.from(mapById.values());
        })
      );
  }

  getAlbumsByGenre(genreId: number): Observable<AlbumListItem[]> {
    return this.http
      .get<DeezerChartResponse>(`${this.api}/chart/${genreId}/albums`, {
        params: { limit: '50' },
      })
      .pipe(map((res) => res.data.map((a) => this.enrichListItem(a))));
  }

  getAlbumById(id: string): Observable<AlbumDetail | null> {
    return this.http.get<DeezerAlbumResponse>(`${this.api}/album/${id}`).pipe(
      map((album) => {
        if (!album?.id) return null;
        const enriched = this.enrichDetail(album);
        return enriched;
      })
    );
  }

  getArtistAlbums(artistId: number): Observable<AlbumListItem[]> {
    return this.http
      .get<{ data: AlbumListItem[] }>(`${this.api}/artist/${artistId}/albums`)
      .pipe(map((res) => res.data.map((a) => this.enrichListItem(a))));
  }

  enrichAlbumGenre(album: AlbumListItem): Observable<AlbumListItem> {
    return this.getAlbumById(String(album.id)).pipe(
      map((detail) => {
        if (!detail) return album;
        return {
          ...album,
          genre_id: detail.genres?.data?.[0]?.id ?? null,
          genre_name: detail.genres?.data?.[0]?.name ?? 'Desconocido',
          release_date: detail.release_date ?? album.release_date,
        };
      })
    );
  }

  private enrichListItem(album: AlbumListItem): AlbumListItem {
    const fans = (album as AlbumDetail).fans ?? Math.floor(Math.random() * 50000) + 1000;
    return {
      ...album,
      rating: Math.round((Math.random() * 4 + 6) * 10) / 10,
      popularity: Math.min(100, Math.floor(fans / 1000)),
      genre_name: album.genre_name ?? 'Cargando...',
    };
  }

  private enrichDetail(album: DeezerAlbumResponse): AlbumDetail {
    const genre = album.genres?.data?.[0];
    const fans = album.fans ?? 0;
    const rating = Math.round((Math.random() * 4 + 6) * 10) / 10;

    const metadataTree: AlbumMetadataNode[] = [
      {
        name: 'Información general',
        children: [
          { name: `Artista: ${album.artist?.name ?? '—'}` },
          { name: `Fecha: ${album.release_date ?? '—'}` },
          { name: `Género: ${genre?.name ?? '—'}` },
          { name: `Sello: ${album.label ?? '—'}` },
        ],
      },
      {
        name: 'Estadísticas',
        children: [
          { name: `Pistas: ${album.nb_tracks ?? 0}` },
          { name: `Fans: ${fans.toLocaleString()}` },
          { name: `Duración total: ${this.formatDuration(album.duration ?? 0)}` },
        ],
      },
    ];

    if (album.tracks?.data?.length) {
      metadataTree.push({
        name: 'Tracklist',
        children: album.tracks.data.slice(0, 8).map((t, i) => ({
          name: `${i + 1}. ${t.title} (${this.formatDuration(t.duration)})`,
        })),
      });
    }

    return {
      ...album,
      genre_id: genre?.id ?? null,
      genre_name: genre?.name,
      rating,
      popularity: Math.min(100, Math.floor(fans / 500)),
      metadataTree,
    };
  }

  private formatDuration(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}
