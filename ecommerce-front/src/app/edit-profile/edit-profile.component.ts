import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

const PERFIL_KEY = 'perfil-usuario';

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './edit-profile.component.html',
  styleUrls: ['./edit-profile.component.css']
})
export class EditProfileComponent implements OnInit {
  profileForm: FormGroup;
  imagenPreview: string | null = null;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  constructor(private fb: FormBuilder) {
    this.profileForm = this.fb.group({
      nombre: ['', Validators.required],
      apellidoPaterno: ['', Validators.required],
      apellidoMaterno: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      celular: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      imagen: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const perfilGuardado = localStorage.getItem(PERFIL_KEY);
    if (perfilGuardado) {
      const perfil = JSON.parse(perfilGuardado);
      this.profileForm.patchValue(perfil);
      this.imagenPreview = perfil.imagen;
    }
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.imagenPreview = reader.result as string;
        this.profileForm.patchValue({ imagen: this.imagenPreview });
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    this.successMessage = null;
    this.errorMessage = null;
    if (this.profileForm.valid) {
      localStorage.setItem(PERFIL_KEY, JSON.stringify(this.profileForm.value));
      window.dispatchEvent(new Event('storage'));
      this.successMessage = '¡Perfil actualizado correctamente!';
    } else {
      this.errorMessage = 'No se pudo actualizar el perfil. Revisa los campos.';
      this.profileForm.markAllAsTouched();
    }
  }
}
