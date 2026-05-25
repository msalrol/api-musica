import { Routes } from '@angular/router';
import { AlbumDetailComponent } from './pages/album-detail/album-detail.component';
import { AlbumsListComponent } from './pages/albums-list/albums-list.component';

export const routes: Routes = [
  { path: '', component: AlbumsListComponent },
  { path: 'album/:id', component: AlbumDetailComponent },
  { path: '**', redirectTo: '' },
];
