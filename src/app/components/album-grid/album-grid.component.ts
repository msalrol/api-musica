import { Component, input } from '@angular/core';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { AlbumListItem } from '../../models/album.interface';

@Component({
  selector: 'app-album-grid',
  imports: [MatTableModule],
  templateUrl: './album-grid.component.html',
  styleUrl: './album-grid.component.scss',
})
export class AlbumGridComponent {
  albums = input.required<AlbumListItem[]>();
  displayedColumns = ['cover', 'title', 'artist', 'genre', 'date'];

  constructor(private router: Router) {}

  goToDetail(album: AlbumListItem): void {
    this.router.navigate(['/album', album.id]);
  }
}
