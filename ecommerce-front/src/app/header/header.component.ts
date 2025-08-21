import { Component, OnInit } from '@angular/core';
import { CartService } from '../services/cart.service';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

const PERFIL_KEY = 'perfil-usuario';

@Component({
  selector: 'app-header',
  imports: [RouterLink, CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit{
  itemCount = 0;
  imagenPerfil: string | null = null;
  nombreUsuario: string | null = null;

  constructor(private cartService:CartService, private router: Router) {}

  ngOnInit(): void {
    this.cartService.getCart().subscribe(cart => {
      this.itemCount = this.cartService.getItemCount();
    });
    this.cargarPerfil();
    window.addEventListener('storage', () => this.cargarPerfil());
  }

  cargarPerfil() {
    const perfilGuardado = localStorage.getItem(PERFIL_KEY);
    if (perfilGuardado) {
      const perfil = JSON.parse(perfilGuardado);
      this.imagenPerfil = perfil.imagen;
      this.nombreUsuario = perfil.nombre;
    } else {
      this.imagenPerfil = null;
      this.nombreUsuario = null;
    }
  }

  cerrarSesion() {
    // Aquí iría la lógica real de logout
    // Limpiar datos de usuario si es necesario
    localStorage.removeItem(PERFIL_KEY);
    this.imagenPerfil = null;
    this.nombreUsuario = null;
    // Redirigir al login
    this.router.navigate(['/login']);
  }
}

