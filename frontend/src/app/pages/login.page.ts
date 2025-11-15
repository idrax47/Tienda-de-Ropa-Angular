import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss'
})
export class LoginPage {
  protected mode: 'login' | 'register' = 'login';
  protected email = '';
  protected password = '';
  protected error: string | null = null;
  protected errorTitle: string | null = null;
  protected info: string | null = null;
  protected infoTitle: string | null = null;
  protected loading = false;

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  private clearMessages(): void {
    this.error = null;
    this.errorTitle = null;
    this.info = null;
    this.infoTitle = null;
  }

  private mapAuthError(e: any, context: 'login' | 'register' | 'google' | 'reset' | 'resend'): void {
    const code = e?.code as string | undefined;
    this.errorTitle = null;

    switch (code) {
      case 'auth/invalid-email':
        this.errorTitle = 'Email no válido';
        this.error = 'Revisa que el email tenga el formato correcto (ejemplo@dominio.com).';
        break;
      case 'auth/missing-password':
      case 'auth/weak-password':
        this.errorTitle = 'Contraseña demasiado débil';
        this.error = 'Usa una contraseña de al menos 6 caracteres y combina letras y números.';
        break;
      case 'auth/email-already-in-use':
        this.errorTitle = 'Este email ya está registrado';
        this.error = 'Prueba a iniciar sesión o usa la opción de recuperar contraseña.';
        break;
      case 'auth/invalid-credential':
      case 'auth/invalid-login-credentials':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        this.errorTitle = 'Credenciales incorrectas';
        this.error = 'El email o la contraseña no son correctos.';
        break;
      case 'auth/too-many-requests':
        this.errorTitle = 'Demasiados intentos';
        this.error = 'Has hecho demasiados intentos en poco tiempo. Espera unos minutos y vuelve a intentarlo.';
        break;
      case 'auth/popup-closed-by-user':
        this.errorTitle = 'Inicio de sesión cancelado';
        this.error = 'Cerraste la ventana de Google antes de terminar. Vuelve a intentarlo.';
        break;
      case 'auth/popup-blocked':
        this.errorTitle = 'Ventana bloqueada';
        this.error = 'Tu navegador ha bloqueado la ventana emergente. Permite las ventanas emergentes para esta página e inténtalo de nuevo.';
        break;
      case 'auth/network-request-failed':
        this.errorTitle = 'Problema de conexión';
        this.error = 'No hemos podido conectar con el servidor. Revisa tu conexión a internet.';
        break;
      case 'auth/email-not-verified':
        this.errorTitle = 'Verifica tu correo';
        this.error = 'Debes verificar tu correo antes de poder entrar. Revisa tu bandeja y vuelve a intentarlo.';
        break;
      default:
        if (context === 'register') {
          this.errorTitle = 'No hemos podido crear tu cuenta';
        } else if (context === 'reset') {
          this.errorTitle = 'No hemos podido enviar el enlace';
        } else if (context === 'resend') {
          this.errorTitle = 'No hemos podido reenviar el correo';
        } else {
          this.errorTitle = 'No hemos podido iniciar sesión';
        }
        this.error = 'Ha ocurrido un error inesperado. Vuelve a intentarlo en unos segundos.';
        break;
    }
  }

  protected async submit(): Promise<void> {
    this.clearMessages();
    this.loading = true;
    try {
      const email = this.email;
      const password = this.password;
      if (!email || !password) {
        this.error = 'Introduce email y contraseña.';
        return;
      }

      if (this.mode === 'login') {
        await this.auth.login(email, password);
      } else {
        await this.auth.register(email, password);
        this.infoTitle = 'Revisa tu bandeja de entrada';
        this.info = 'Te hemos enviado un correo para verificar tu cuenta. Haz clic en el enlace y vuelve a iniciar sesión.';
        return;
      }

      await this.router.navigateByUrl('/account');
    } catch (e: any) {
      this.mapAuthError(e, this.mode);
    } finally {
      this.loading = false;
    }
  }

  protected async loginWithGoogle(): Promise<void> {
    this.clearMessages();
    this.loading = true;
    try {
      await this.auth.loginWithGoogle();
      await this.router.navigateByUrl('/account');
    } catch (e: any) {
      this.mapAuthError(e, 'google');
    } finally {
      this.loading = false;
    }
  }

  protected toggleMode(): void {
    this.mode = this.mode === 'login' ? 'register' : 'login';
    this.clearMessages();
  }

  protected async resetPassword(): Promise<void> {
    this.clearMessages();
    const email = this.email;
    if (!email) {
      this.errorTitle = 'Introduce tu email';
      this.error = 'Escribe el email con el que te registraste para enviarte el enlace.';
      return;
    }

    this.loading = true;
    try {
      await this.auth.resetPassword(email);
      this.infoTitle = 'Hemos enviado un enlace';
      this.info = 'Si existe una cuenta con ese correo, te hemos enviado un email para restablecer tu contraseña.';
    } catch (e: any) {
      this.mapAuthError(e, 'reset');
    } finally {
      this.loading = false;
    }
  }

  protected async resendVerification(): Promise<void> {
    this.clearMessages();
    const email = this.email;
    if (!email) {
      this.errorTitle = 'Introduce tu email';
      this.error = 'Escribe el email de tu cuenta para reenviar el correo de verificación.';
      return;
    }

    this.loading = true;
    try {
      // Iniciamos sesión para recuperar el usuario y enviamos el correo de verificación de nuevo
      const cred = await this.auth.login(email, this.password || '');
      await this.auth.resendVerificationEmail(cred.user);
      this.infoTitle = 'Correo de verificación reenviado';
      this.info = 'Revisa de nuevo tu bandeja de entrada y sigue el enlace para activar tu cuenta.';
    } catch (e: any) {
      this.mapAuthError(e, 'resend');
    } finally {
      this.loading = false;
    }
  }
}
