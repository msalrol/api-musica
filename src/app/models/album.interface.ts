export interface DeezerArtist {
  id: number;
  name: string;
  picture_xl?: string;
}

export interface DeezerGenre {
  id: number;
  name: string;
}

export interface DeezerTrack {
  id: number;
  title: string;
  duration: number;
  track_position?: number;
  preview?: string;
}

export interface AlbumListItem {
  id: number;
  title: string;
  cover_xl: string;
  artist: DeezerArtist;
  release_date?: string;
  genre_id?: number | null;
  genre_name?: string;
  /** Propiedades añadidas manualmente para Material (slider, progress) */
  rating?: number;
  popularity?: number;
}

export interface AlbumDetail extends AlbumListItem {
  nb_tracks?: number;
  fans?: number;
  record_type?: string;
  duration?: number;
  label?: string;
  genres?: { data: DeezerGenre[] };
  tracks?: { data: DeezerTrack[] };
  explicit_lyrics?: boolean;
  /** Para mat-tree */
  metadataTree?: AlbumMetadataNode[];
}

export interface AlbumMetadataNode {
  name: string;
  children?: AlbumMetadataNode[];
}

export interface DeezerChartResponse {
  data: AlbumListItem[];
}

export interface DeezerAlbumResponse extends AlbumDetail {}

export interface DeezerSearchResponse {
  data: Array<{
    id: number;
    title?: string;
    name?: string;
    album?: AlbumListItem;
    artist?: DeezerArtist;
    cover_xl?: string;
    picture_xl?: string;
    release_date?: string;
  }>;
}
