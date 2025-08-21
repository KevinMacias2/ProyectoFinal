import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { CartService } from '../services/cart.service';
import { OrderService } from '../services/order.service';
import { CartItem } from '../models/cart-item';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';



@Component({
  selector: 'app-checkout',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit{
  cartItems: CartItem[] = [];
  total = 0;
  paymentMethod: string = '';
  cardDetails = {
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCvv: ''
  };
  paypalEmail: string = '';
  paymentError: string = '';
  
  customerDetails = {
    customerName: '',
    email: '',
    phone: '',
    address: ''
  };

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cartService.getCart().subscribe(items => {
      this.cartItems = items;
      this.total = this.cartService.getTotal();
      
      // si el carrito está vacío
      if (this.cartItems.length === 0) {
        this.router.navigate(['/productos']);
      }
    });
  }

  onSubmit(form: NgForm): void {
    this.paymentError = '';
    if (!form.valid) {
      this.paymentError = 'Completa todos los datos de contacto.';
      return;
    }
    if (!this.paymentMethod) {
      this.paymentError = 'Selecciona un método de pago.';
      return;
    }
    if (this.paymentMethod === 'tarjeta') {
      if (!this.cardDetails.cardNumber || !this.cardDetails.cardName || !this.cardDetails.cardExpiry || !this.cardDetails.cardCvv) {
        this.paymentError = 'Completa todos los datos de la tarjeta.';
        return;
      }
    }
    if (this.paymentMethod === 'paypal') {
      if (!this.paypalEmail) {
        this.paymentError = 'Ingresa el correo de PayPal.';
        return;
      }
    }
    // Preparar datos de pago para el backend
    let paymentData: any = { method: this.paymentMethod };
    if (this.paymentMethod === 'tarjeta') {
      paymentData = { ...paymentData, ...this.cardDetails };
    } else if (this.paymentMethod === 'paypal') {
      paymentData = { ...paymentData, paypalEmail: this.paypalEmail };
    }
    // Crear la orden incluyendo los datos de pago
    this.orderService.createOrder(
      { ...this.customerDetails, payment: paymentData },
      this.cartItems,
      this.total
    );
    this.router.navigate(['/confirmacion']);
  }

  onCardExpiryInput(event: any) {
    let value = event.target.value.replace(/[^0-9]/g, '');
    if (value.length > 2) {
      value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    this.cardDetails.cardExpiry = value.slice(0, 5);
  }
}
