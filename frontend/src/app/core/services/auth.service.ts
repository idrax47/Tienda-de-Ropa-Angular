import { Injectable, signal } from '@angular/core';
import { Auth, authState, createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, sendEmailVerification, signOut, User } from '@angular/fire/auth';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(null);

  constructor(private readonly auth: Auth) {
    authState(this.auth).subscribe((u) => this.user.set(u));
  }

  async login(email: string, password: string) {
    const cred = await signInWithEmailAndPassword(this.auth, email, password);
    if (!cred.user.emailVerified) {
      await signOut(this.auth);
      const err: any = new Error('EMAIL_NOT_VERIFIED');
      err.code = 'auth/email-not-verified';
      throw err;
    }
    return cred;
  }

  async register(email: string, password: string) {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    await sendEmailVerification(cred.user);
    return cred;
  }

  resetPassword(email: string) {
    return sendPasswordResetEmail(this.auth, email);
  }

  resendVerificationEmail(user: User) {
    return sendEmailVerification(user);
  }

  logout() {
    return signOut(this.auth);
  }

  async loginWithGoogle() {
    await signInWithPopup(this.auth, new GoogleAuthProvider());
  }

  async requireUser(): Promise<User> {
    const u = await firstValueFrom(authState(this.auth));
    if (!u) throw new Error('NOT_AUTHENTICATED');
    return u;
  }
}
