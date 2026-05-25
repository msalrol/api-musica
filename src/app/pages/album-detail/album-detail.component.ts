import { DecimalPipe } from '@angular/common';
import { FlatTreeControl } from '@angular/cdk/tree';
import { Component, OnInit, signal } from '@angular/core';
import { MatTreeFlatDataSource, MatTreeFlattener } from '@angular/material/tree';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSliderModule } from '@angular/material/slider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTreeModule } from '@angular/material/tree';
import { FormsModule } from '@angular/forms';
import { AlbumDetail, AlbumListItem, AlbumMetadataNode } from '../../models/album.interface';
import { DeezerService } from '../../services/deezer.service';
import { AlbumCardComponent } from '../../components/album-card/album-card.component';

interface FlatNode {
  expandable: boolean;
  name: string;
  level: number;
}

@Component({
  selector: 'app-album-detail',
  imports: [
    DecimalPipe,
    RouterLink,
    FormsModule,
    MatButtonModule,
    MatExpansionModule,
    MatIconModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatSliderModule,
    MatTabsModule,
    MatTreeModule,
    AlbumCardComponent,
  ],
  templateUrl: './album-detail.component.html',
  styleUrl: './album-detail.component.scss',
})
export class AlbumDetailComponent implements OnInit {
  album = signal<AlbumDetail | null>(null);
  related = signal<AlbumListItem[]>([]);
  loading = signal(true);
  showAllDetails = signal(false);
  userRating = 7;

  private transformer = (node: AlbumMetadataNode, level: number): FlatNode => ({
    expandable: !!node.children && node.children.length > 0,
    name: node.name,
    level,
  });

  treeControl = new FlatTreeControl<FlatNode>(
    (node) => node.level,
    (node) => node.expandable
  );

  treeFlattener = new MatTreeFlattener(
    this.transformer,
    (node) => node.level,
    (node) => node.expandable,
    (node) => node.children
  );

  dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);

  constructor(
    private deezer: DeezerService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/']);
      return;
    }

    this.deezer.getAlbumById(id).subscribe({
      next: (detail) => {
        if (!detail) {
          this.router.navigate(['/']);
          return;
        }
        this.album.set(detail);
        this.userRating = detail.rating ?? 7;
        if (detail.metadataTree) {
          this.dataSource.data = detail.metadataTree;
          this.treeControl.expandAll();
        }
        this.loading.set(false);

        if (detail.artist?.id) {
          this.deezer.getArtistAlbums(detail.artist.id).subscribe((items) => {
            this.related.set(items.filter((a) => a.id !== detail.id).slice(0, 6));
          });
        }
      },
      error: () => this.router.navigate(['/']),
    });
  }

  toggleDetails(): void {
    this.showAllDetails.update((v) => !v);
  }

  hasChild = (_: number, node: FlatNode) => node.expandable;
}
