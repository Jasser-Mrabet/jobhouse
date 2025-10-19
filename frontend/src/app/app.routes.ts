import { Routes } from '@angular/router';
import  {  authGuard } from './roleguard-guard';
export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'signup',
    loadComponent: () => import('./auth/signup/signup.page').then(m => m.SignupPage)
  },
  {
    path: 'freelancer',
    loadComponent: () => import('./freelancer/freelancer.page').then( m => m.FreelancerPage),
    canActivate: [authGuard] 
  },
  {
    path: 'jobseeker',
    loadComponent: () => import('./jobseeker/jobseeker.page').then( m => m.JobseekerPage),
        canActivate: [authGuard] 

  },
];
