import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { tap, switchMap } from 'rxjs/operators';
import { Platform } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';
import { Preferences } from '@capacitor/preferences';
import { environment } from '../../environments/environment';

export enum Role {
  FREELANCER = 'freelancer',
  HIRER = 'hirer',
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  role?: Role;
  isEmailVerified?: boolean;
}

export interface AccessToken {
  id: string;
  email: string;
  role: Role;
  username: string;
  access_token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = `${environment.apiBaseUrl}/auth`;
  private storageInitialized = false;
  
  constructor(
    private http: HttpClient, 
    private storage: Storage,
    private platform: Platform
  ) {
    this.initStorage();
  }

  private async initStorage() {
    if (!this.storageInitialized) {
      await this.storage.create();
      this.storageInitialized = true;
    }
  }

  private async ensureStorageReady(): Promise<void> {
    if (!this.storageInitialized) {
      await this.initStorage();
    }
  }

  login(credentials: LoginDto): Observable<AccessToken> {
    return this.http.post<AccessToken>(`${this.API_URL}/login`, credentials)
      .pipe(
        switchMap(response => 
          from(this.storeAuthData(response)).pipe(
            tap(() => console.log('Auth data stored successfully')),
            switchMap(() => [response])
          )
        )
      );
  }

  private async storeAuthData(response: AccessToken): Promise<void> {
    await this.ensureStorageReady();
    
    try {
      // Ionic Storage
      await this.storage.set('access_token', response.access_token);
      await this.storage.set('user', JSON.stringify(response));

      // Capacitor Preferences (native-like key/value)
      await Preferences.set({ key: 'access_token', value: response.access_token });
      await Preferences.set({ key: 'user', value: JSON.stringify(response) });

      // Web localStorage fallback
      try {
        localStorage.setItem('access_token', response.access_token);
        localStorage.setItem('user', JSON.stringify(response));
      } catch {}

      console.log('Token and user info stored successfully (Storage + Preferences + localStorage)');
    } catch (err) {
      console.error('Error storing auth data', err);
      throw err;
    }
  }

  register(user: CreateUserDto): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/register`, user);
  }

  async isLoggedIn(): Promise<boolean> {
    await this.ensureStorageReady();
    // Try Ionic Storage first
    let token = await this.storage.get('access_token');
    if (!token) {
      // Try Capacitor Preferences
      const pref = await Preferences.get({ key: 'access_token' });
      token = pref.value ?? null;
    }
    if (!token) {
      // Try localStorage
      try { token = localStorage.getItem('access_token'); } catch {}
    }
    return !!token;
  }

  async logout(): Promise<void> {
    await this.ensureStorageReady();
    try {
      await this.storage.remove('access_token');
      await this.storage.remove('user');
      await Preferences.remove({ key: 'access_token' });
      await Preferences.remove({ key: 'user' });
      try {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
      } catch {}
      console.log('User logged out successfully');
    } catch (err) {
      console.error('Error during logout', err);
    }
  }

  async getCurrentUser(): Promise<AccessToken | null> {
    await this.ensureStorageReady();
    try {
      // Ionic Storage
      let userData: any = await this.storage.get('user');
      if (!userData) {
        // Capacitor Preferences
        const pref = await Preferences.get({ key: 'user' });
        userData = pref.value ?? null;
      }
      if (!userData) {
        // localStorage
        try { userData = localStorage.getItem('user'); } catch {}
      }
      if (!userData) return null;
      if (typeof userData === 'string') {
        try { return JSON.parse(userData) as AccessToken; } catch { return null; }
      }
      return userData as AccessToken;
    } catch (err) {
      console.error('Error getting current user', err);
      return null;
    }
  }

  async getToken(): Promise<string | null> {
    await this.ensureStorageReady();
    // Ionic Storage
    let token: any = await this.storage.get('access_token');
    if (token) return token;
    // Preferences
    const pref = await Preferences.get({ key: 'access_token' });
    if (pref.value) return pref.value;
    // localStorage
    try { return localStorage.getItem('access_token'); } catch { return null; }
  }

  // Additional utility methods
  async getUserRole(): Promise<Role | null> {
    const user = await this.getCurrentUser();
    return user?.role || null;
  }

  async getUserId(): Promise<string | null> {
    const user = await this.getCurrentUser();
    return user?.id || null;
  }

  // Check if user is a specific role
  async isFreelancer(): Promise<boolean> {
    const role = await this.getUserRole();
    return role === Role.FREELANCER;
  }

  async isHirer(): Promise<boolean> {
    const role = await this.getUserRole();
    return role === Role.HIRER;
  }

  // Clear all storage (for debugging or reset)
  async clearAllStorage(): Promise<void> {
    await this.ensureStorageReady();
    await this.storage.clear();
    console.log('All storage cleared');
  }
}