import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonItem, 
  IonInput, 
  IonButton, 
  IonLabel, 
  IonCard, 
  IonCardContent, 
  IonCardHeader, 
  IonCardTitle,
  IonText,
  IonSpinner,
  IonSegment,
  IonSegmentButton,
  IonNote,
  IonIcon,
  IonBackButton,
  IonButtons
} from '@ionic/angular/standalone';
import { AuthService, CreateUserDto, Role } from '../../services/auth.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    CommonModule, 
    FormsModule,
    IonItem,
    IonInput,
    IonButton,
    IonLabel,
    IonCard,
    IonCardContent,
   
    IonText,
    IonSpinner,
    IonSegment,
    IonSegmentButton,
    IonIcon,
    IonBackButton,
    IonButtons
  ]
})
export class SignupPage implements OnInit {
  userData: CreateUserDto = {
    name: '',
    email: '',
    password: '',
    role: Role.FREELANCER // Default role
  };
  
  confirmPassword: string = '';
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  
  // Define roles for template access
  roles = Role;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async ngOnInit() {
let lol   =await this.authService.isLoggedIn()
 if (lol) {
      this.router.navigate(['/home']);
    }
  }

  signup() {
    if (this.userData.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return;
    }
    
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    
    this.authService.register(this.userData)
      .pipe(
        catchError(error => {
          this.errorMessage = error.error?.message || 'Failed to register. Please try again.';
          return of(null);
        })
      )
      .subscribe(response => {
        this.isLoading = false;
        
        if (response) {
          this.successMessage = 'Registration successful! Please check your email to verify your account.';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 3000);
        }
      });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
