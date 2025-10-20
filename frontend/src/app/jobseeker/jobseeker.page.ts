import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonLabel, IonInput, IonTextarea, IonButton, IonSelect, IonSelectOption, IonChip, IonIcon, IonSpinner, IonButtons, LoadingController, ToastController } from '@ionic/angular/standalone';
import { RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { add, briefcaseOutline, cashOutline, timeOutline, peopleOutline, lockClosed, logIn } from 'ionicons/icons';
import { JobPostsService, JobPost } from '../services/job-posts.service';

@Component({
  selector: 'app-jobseeker',
  templateUrl: './jobseeker.page.html',
  styleUrls: ['./jobseeker.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonCard,
    IonCardHeader, IonCardTitle, IonCardContent, IonItem,
    IonLabel, IonInput, IonTextarea, IonButton, IonSelect,
    IonSelectOption, IonChip, IonIcon, IonSpinner, IonButtons,
    CommonModule, FormsModule, RouterModule
  ]
})
export class JobseekerPage implements OnInit {
  isLoading = false;
  isSubmitting = false;
  
  jobPost: JobPost = {
    title: '',
    description: '',
    budget: 0,
    category: '',
    skills: [],
    duration: '',
    company: ''
  };

  categories = [
    'web-development',
    'mobile-development', 
    'design',
    'writing',
    'marketing',
    'data-entry',
    'other'
  ];

  durations = [
    'Less than 1 week',
    '1-2 weeks',
    '1 month',
    '2-3 months',
    '3-6 months',
    'More than 6 months'
  ];

  constructor(
    private loadingController: LoadingController,
    private toastController: ToastController,
    private jobPostsService: JobPostsService
  ) {
    addIcons({ add, briefcaseOutline, cashOutline, timeOutline, peopleOutline, lockClosed, logIn });
  }

  ngOnInit() {}

  isLoggedIn(): boolean {
    const token = localStorage.getItem('access_token');
    return !!token;
  }

  addSkill(skill: string | number | null | undefined) {
    const skillStr = String(skill || '').trim();
    if (skillStr) {
      // Handle comma-separated skills
      const skills = skillStr.split(',').map(s => s.trim()).filter(s => s.length > 0);
      
      skills.forEach(skill => {
        if (!this.jobPost.skills.includes(skill)) {
          this.jobPost.skills.push(skill);
        }
      });
      
      console.log('Current skills:', this.jobPost.skills);
    }
  }

  removeSkill(skill: string) {
    this.jobPost.skills = this.jobPost.skills.filter(s => s !== skill);
  }

  async submitJob() {
    if (!this.validateForm()) {
      return;
    }

    // Check if user is logged in
    const token = localStorage.getItem('access_token');
    if (!token) {
      this.presentToast('Please log in first to post a job', 'warning');
      return;
    }

    this.isSubmitting = true;
    const loading = await this.loadingController.create({
      message: 'Posting job...'
    });
    await loading.present();

    try {
      console.log('Submitting job post:', this.jobPost);
      const result = await this.jobPostsService.createJobPost(this.jobPost).toPromise();
      console.log('Job post result:', result);
      await loading.dismiss();
      this.isSubmitting = false;
      this.presentToast('Job posted successfully!', 'success');
      this.resetFormPrivate();
    } catch (error: any) {
      console.error('Error posting job:', error);
      console.error('Error details:', error.error);
      console.error('Error message:', error.message);
      await loading.dismiss();
      this.isSubmitting = false;
      
      // Show more specific error message
      const errorMessage = error.error?.message || error.message || 'Unknown error occurred';
      this.presentToast(`Error: ${errorMessage}`, 'danger');
    }
  }

  private validateForm(): boolean {
    console.log('Validating form with data:', this.jobPost);
    console.log('Skills array:', this.jobPost.skills);
    console.log('Skills length:', this.jobPost.skills.length);
    
    if (!this.jobPost.title.trim()) {
      this.presentToast('Please enter a job title', 'warning');
      return false;
    }
    if (!this.jobPost.description.trim()) {
      this.presentToast('Please enter a job description', 'warning');
      return false;
    }
    if (this.jobPost.budget <= 0) {
      this.presentToast('Please enter a valid budget', 'warning');
      return false;
    }
    if (!this.jobPost.category) {
      this.presentToast('Please select a category', 'warning');
      return false;
    }
    if (this.jobPost.skills.length === 0) {
      this.presentToast('Please add at least one skill', 'warning');
      return false;
    }
    if (!this.jobPost.duration) {
      this.presentToast('Please select a duration', 'warning');
      return false;
    }
    if (!this.jobPost.company.trim()) {
      this.presentToast('Please enter your company name', 'warning');
      return false;
    }
    return true;
  }

  resetForm() {
    this.jobPost = {
      title: '',
      description: '',
      budget: 0,
      category: '',
      skills: [],
      duration: '',
      company: ''
    };
  }

  private resetFormPrivate() {
    this.jobPost = {
      title: '',
      description: '',
      budget: 0,
      category: '',
      skills: [],
      duration: '',
      company: ''
    };
  }

  private async presentToast(message: string, color: 'success' | 'danger' | 'warning' | 'primary' = 'primary') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}