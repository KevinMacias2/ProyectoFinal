import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  product: Product | undefined;
  successMessage: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.product = this.productService.getAllProducts().find(p => p.id === id);
  }

  volverAProductos() {
    this.router.navigate(['/productos']);
  }

  eliminarProducto() {
    if (this.product) {
      this.productService.deleteProductById(this.product.id);
      this.successMessage = 'Producto eliminado correctamente.';
      setTimeout(() => this.router.navigate(['/productos']), 1200);
    }
  }
}
