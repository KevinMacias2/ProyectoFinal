import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';

@Component({
  selector: 'app-edit-product',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './edit-product.component.html',
  styleUrls: ['./edit-product.component.css']
})
export class EditProductComponent implements OnInit {
  productForm: FormGroup;
  categorias = [
    'Gomitas', 'Dulce Suave', 'Dulce Masizo', 'Chocolates', 'Paletas', 'Chicles', 'Botanas', 'Galletas'
  ];
  imagenPreview: string | null = null;
  successMessage: string | null = null;
  errorMessage: string | null = null;
  productId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService
  ) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0.01)]],
      imageUrl: ['', Validators.required],
      category: ['', Validators.required],
      stock: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.productId = Number(this.route.snapshot.paramMap.get('id'));
    const product = this.productService.getAllProducts().find(p => p.id === this.productId);
    if (product) {
      this.productForm.patchValue(product);
      this.imagenPreview = product.imageUrl;
    }
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.imagenPreview = reader.result as string;
        this.productForm.patchValue({ imageUrl: this.imagenPreview });
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    this.successMessage = null;
    this.errorMessage = null;
    if (this.productForm.valid && this.productId !== null) {
      const updatedProduct: Product = { id: this.productId, ...this.productForm.value };
      this.productService.updateProduct(updatedProduct);
      this.successMessage = '¡Producto actualizado correctamente!';
      setTimeout(() => this.router.navigate(['/producto', this.productId]), 1200);
    } else {
      this.errorMessage = 'No se pudo actualizar el producto. Revisa los campos.';
      this.productForm.markAllAsTouched();
    }
  }
}
