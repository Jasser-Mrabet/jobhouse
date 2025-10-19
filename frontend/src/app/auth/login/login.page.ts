import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonInput, IonButton, IonLabel, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonText, IonSpinner, IonIcon, IonNote, IonCardSubtitle } from '@ionic/angular/standalone';
import { AuthService, LoginDto } from '../../services/auth.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    IonItem,
    IonInput,
    IonButton,
  
    IonCard,
    IonCardContent,
 
    IonText,
    IonSpinner,
    IonIcon,
 
]
})
export class LoginPage implements OnInit {
  loginData: LoginDto = {
    email: '',
    password: ''
  };
  
  isLoading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async ngOnInit() {
    if (await this.authService.isLoggedIn()) {
      this.router.navigate(['/home']);
    }
  }

  login() {
    this.isLoading = true;
    this.errorMessage = '';
    
    this.authService.login(this.loginData)
      .pipe(
        catchError(error => {
          this.errorMessage = error.error?.message || 'Failed to login. Please try again.';
          return of(null);
        })
      )
      .subscribe(response => {
        this.isLoading = false;
          if (response) {
          if(response.role === 'freelancer'){
            this.router.navigate(['/freelancer']);
          } else {
            this.router.navigate(['/jobseeker']);
        }
      }
  });
  }

  goToSignup() {
    this.router.navigate(['/signup']);
  }
}
