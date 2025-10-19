import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonRow, IonCol, IonSearchbar, IonSelect, IonSelectOption, IonList, IonItem, IonLabel, IonButton, IonIcon, IonBadge, IonChip, IonSpinner, IonItemSliding, IonItemOptions, IonItemOption, IonButtons, LoadingController, ToastController, ModalController, IonGrid } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  rocket, 
  personCircle, 
  refresh, 
  briefcaseOutline, 
  timeOutline, 
  peopleOutline,
  checkmarkDone,
  paperPlane,
  eye,
  heart,
  heartOutline,
  add
} from 'ionicons/icons';

// Import the pipes


// Temporary interfaces - we'll create services later
export interface Job {
  id: string;
  title: string;
  description: string;
  company: string;
  budget: number;
  category: string;
  skills: string[];
  duration: string;
  postedDate: string;
  proposals: number;
  status: 'open' | 'closed' | 'in-progress';
}

export interface FreelancerStats {
  totalJobs: number;
  applicationsSent: number;
  activeProposals: number;
  jobsWon: number;
}

@Component({
  selector: 'app-freelancer',
  templateUrl: './freelancer.page.html',
  styleUrls: ['./freelancer.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonCard,
    IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
    IonRow, IonCol, IonSearchbar, IonSelect, IonSelectOption,
    IonList, IonItem, IonLabel, IonButton, IonIcon, IonBadge,
    IonChip, IonSpinner, IonItemSliding, IonItemOptions, IonItemOption,
    IonButtons,
    CommonModule,
    FormsModule,
    IonGrid
]
})
export class FreelancerPage implements OnInit {
  isLoading = true;
  isSubmittingProposal = false;
  
  // Jobs data - using mock data for now
  allJobs: Job[] = [
    {
      id: '1',
      title: 'React Native Developer Needed',
      description: 'We need an experienced React Native developer to build a cross-platform mobile app for our startup. The app should include user authentication, real-time chat, and payment integration.',
      company: 'TechStart Inc',
      budget: 2500,
      category: 'mobile-development',
      skills: ['React Native', 'JavaScript', 'Firebase', 'Stripe'],
      duration: '2 months',
      postedDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      proposals: 8,
      status: 'open'
    },
    {
      id: '2',
      title: 'UI/UX Designer for E-commerce Platform',
      description: 'Looking for a talented UI/UX designer to redesign our e-commerce platform. Must have experience with Figma and responsive design principles.',
      company: 'ShopEasy',
      budget: 1500,
      category: 'design',
      skills: ['Figma', 'UI/UX', 'Wireframing', 'Prototyping'],
      duration: '3 weeks',
      postedDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
      proposals: 12,
      status: 'open'
    },
    {
      id: '3',
      title: 'Full Stack Developer (Node.js + React)',
      description: 'We are seeking a full-stack developer to help build our SaaS platform. Experience with Node.js, React, PostgreSQL, and AWS required.',
      company: 'CloudSolutions LLC',
      budget: 5000,
      category: 'web-development',
      skills: ['Node.js', 'React', 'PostgreSQL', 'AWS', 'TypeScript'],
      duration: '3 months',
      postedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
      proposals: 15,
      status: 'open'
    },
    {
      id: '4',
      title: 'Content Writer for Tech Blog',
      description: 'Need a skilled content writer to create engaging articles about web development, programming, and technology trends.',
      company: 'DevInsights',
      budget: 800,
      category: 'writing',
      skills: ['Content Writing', 'SEO', 'Technology', 'Blogging'],
      duration: '1 month',
      postedDate: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
      proposals: 5,
      status: 'open'
    }
  ];
  
  filteredJobs: Job[] = [];
  
  // Search and filter
  searchTerm = '';
  selectedCategory = '';
  selectedBudget = '';
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  hasMoreJobs = false; // No more jobs with mock data
  
  // User data
  appliedJobs: string[] = ['1']; // User has applied to job 1
  favoriteJobs: string[] = ['2']; // User has favorited job 2
  stats: FreelancerStats = {
    totalJobs: 4,
    applicationsSent: 1,
    activeProposals: 1,
    jobsWon: 0
  };

  constructor(
    private loadingController: LoadingController,
    private toastController: ToastController,
    private modalController: ModalController
  ) {
    addIcons({ 
      rocket, personCircle, refresh, briefcaseOutline, timeOutline, 
      peopleOutline, checkmarkDone, paperPlane, eye, heart, heartOutline, add 
    });
  }

  async ngOnInit() {
    await this.loadInitialData();
  }

  async loadInitialData() {
    const loading = await this.loadingController.create({
      message: 'Loading jobs...'
    });
    await loading.present();

    try {
      // Using mock data - no API call needed
      this.filteredJobs = [...this.allJobs];
      
      // Simulate loading delay
      setTimeout(async () => {
        await loading.dismiss();
        this.isLoading = false;
      }, 1000);
      
    } catch (error) {
      console.error('Error loading initial data:', error);
      this.presentToast('Error loading jobs. Please try again.', 'danger');
      await loading.dismiss();
      this.isLoading = false;
    }
  }

  filterJobs() {
    if (!this.searchTerm && !this.selectedCategory && !this.selectedBudget) {
      this.filteredJobs = [...this.allJobs];
      return;
    }

    this.filteredJobs = this.allJobs.filter(job => {
      // Search term filter
      const matchesSearch = !this.searchTerm || 
        job.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        job.skills.some(skill => skill.toLowerCase().includes(this.searchTerm.toLowerCase()));

      // Category filter
      const matchesCategory = !this.selectedCategory || job.category === this.selectedCategory;

      // Budget filter (simplified)
      const matchesBudget = !this.selectedBudget || this.matchesBudgetRange(job.budget, this.selectedBudget);

      return matchesSearch && matchesCategory && matchesBudget;
    });
  }

  matchesBudgetRange(budget: number, range: string): boolean {
    switch (range) {
      case '0-100': return budget <= 100;
      case '100-500': return budget > 100 && budget <= 500;
      case '500-1000': return budget > 500 && budget <= 1000;
      case '1000+': return budget > 1000;
      default: return true;
    }
  }

  hasApplied(jobId: string): boolean {
    return this.appliedJobs.includes(jobId);
  }

  isFavorite(jobId: string): boolean {
    return this.favoriteJobs.includes(jobId);
  }

  getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'web-development': 'primary',
      'mobile-development': 'secondary',
      'design': 'tertiary',
      'writing': 'success',
      'marketing': 'warning'
    };
    return colors[category] || 'medium';
  }

  async openProposalModal(job: Job) {
    // Temporary - just mark as applied
    this.appliedJobs.push(job.id);
    
    // Update stats
    this.stats.applicationsSent++;
    
    this.presentToast(`Proposal submitted for: ${job.title}`, 'success');
  }

  async viewJobDetails(job: Job) {
    this.presentToast(`Viewing details for: ${job.title}`, 'primary');
  }

  async viewProposal(jobId: string) {
    this.presentToast('Viewing your proposal', 'primary');
  }

  async toggleFavorite(job: Job) {
    const jobId = job.id;
    const isCurrentlyFavorite = this.isFavorite(jobId);

    try {
      if (isCurrentlyFavorite) {
        this.favoriteJobs = this.favoriteJobs.filter(id => id !== jobId);
        this.presentToast('Job removed from favorites', 'medium');
      } else {
        this.favoriteJobs.push(jobId);
        this.presentToast('Job added to favorites', 'primary');
      }
    } catch (error) {
      console.error('Error updating favorites:', error);
      this.presentToast('Error updating favorites', 'danger');
    }
  }

  async refreshJobs() {
    this.isLoading = true;
    await this.loadInitialData();
    this.presentToast('Jobs refreshed', 'success');
  }

  async loadMoreJobs() {
    // No more jobs with mock data
    this.presentToast('No more jobs available', 'medium');
  }

  async viewProfile() {
    this.presentToast('Opening profile...', 'primary');
  }

  private async presentToast(message: string, color: 'success' | 'danger' | 'warning' | 'primary' | 'medium' = 'primary') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}