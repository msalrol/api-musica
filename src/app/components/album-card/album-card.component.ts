import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { AlbumListItem } from '../../models/album.interface';

@Component({
  selector: 'app-album-card',
  imports: [RouterLink, MatCardModule],
  templateUrl: './album-card.component.html',
  styleUrl: './album-card.component.scss',
})
export class AlbumCardComponent {
  album = input.required<AlbumListItem>();
}
