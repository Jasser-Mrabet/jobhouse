import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { inject } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { ToastController } from '@ionic/angular';

export const authGuard: CanActivateFn = async (route, state) => {
  const router = inject(Router);
  const toastController = inject(ToastController);

  const LOGIN_ROUTE = '/login';
  const TOAST_DURATION = 3000;
  const TOAST_POSITION = 'top';

  async function showToast(message: string, color: string): Promise<void> {
    try {
      const toast = await toastController.create({
        message,
        duration: TOAST_DURATION,
        position: TOAST_POSITION,
        color,
        cssClass: 'custom-toast'
      });
      await toast.present();
    } catch (error) {
      console.error('Failed to show toast:', error);
    }
  }

  try {
    // 1) Check authentication token in Preferences, then localStorage
    let token: string | null = (await Preferences.get({ key: 'access_token' })).value ?? null;
    if (!token) {
      try { token = localStorage.getItem('access_token'); } catch { token = null; }
    }

    if (!token) {
      await showToast('Please log in to access this page', 'warning');
      return router.createUrlTree([LOGIN_ROUTE], { queryParams: { returnUrl: state.url } });
    }

    // 2) Enforce role-based route restrictions
    const userRaw = (await Preferences.get({ key: 'user' })).value ?? ((): string | null => {
      try { return localStorage.getItem('user'); } catch { return null; }
    })();

    let role: string | null = null;
    if (userRaw) {
      try { role = JSON.parse(userRaw).role; } catch { role = null; }
    }

    const url = state.url || '';
    const goingToFreelancer = url.startsWith('/freelancer');
    const goingToJobseeker = url.startsWith('/jobseeker');

    // If role known, block cross-access and redirect to the correct dashboard
    if (role === 'freelancer' && goingToJobseeker) {
      await showToast('You do not have permission to access Job Seeker pages', 'warning');
      return router.createUrlTree(['/freelancer']);
    }
    if (role === 'hirer' && goingToFreelancer) {
      await showToast('You do not have permission to access Freelancer pages', 'warning');
      return router.createUrlTree(['/jobseeker']);
    }

    return true;
  } catch (error) {
    await showToast('Authentication error, please log in again', 'danger');
    return router.createUrlTree([LOGIN_ROUTE], { queryParams: { returnUrl: state.url } });
  }
};



