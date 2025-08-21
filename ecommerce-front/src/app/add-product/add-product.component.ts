import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';

@Component({
  selector: 'app-add-product',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-product.component.html',
  styleUrls: ['./add-product.component.css']
})
export class AddProductComponent {
  productForm: FormGroup;
  categorias = [
    'Gomitas', 'Dulce Suave', 'Dulce Masizo', 'Chocolates', 'Paletas', 'Chicles', 'Botanas', 'Galletas'
  ];
  imagenPreview: string | null = null;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  constructor(private fb: FormBuilder, private productService: ProductService) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0.01)]],
      imageUrl: ['', Validators.required], // Guardará base64
      category: ['', Validators.required],
      stock: [0, [Validators.required, Validators.min(0)]]
    });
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
    if (this.productForm.valid) {
      // Crear producto con id único
      const products = this.productService.getAllProducts();
      const newProduct: Product = {
        ...this.productForm.value,
        id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1
      };
      this.productService.addProduct(newProduct);
      this.successMessage = '¡Producto agregado correctamente!';
      this.productForm.reset();
      this.imagenPreview = null;
    } else {
      this.errorMessage = 'No se pudo agregar el producto. Por favor, revisa los campos.';
      this.productForm.markAllAsTouched();
    }
  }
}
