import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonRow, IonCol, IonSearchbar, IonSelect, IonSelectOption, IonList, IonItem, IonLabel, IonButton, IonIcon, IonBadge, IonChip, IonSpinner, IonItemSliding, IonItemOptions, IonItemOption, IonButtons, LoadingController, ToastController, ModalController, IonGrid, IonText } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { JobsService, JobItem, FreelancerUser } from '../services/jobs.service';
import { CombinedJobsService } from '../services/combined-jobs.service';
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
  freelancerUrl?: string;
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
      status: 'open',
      freelancerUrl: 'https://www.freelancer.com/projects/mobile-development/react-native-developer-needed'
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
      status: 'open',
      freelancerUrl: 'https://www.freelancer.com/projects/design/ui-ux-designer-ecommerce-platform'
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
      status: 'open',
      freelancerUrl: 'https://www.freelancer.com/projects/web-development/full-stack-developer-nodejs-react'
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
      status: 'open',
      freelancerUrl: 'https://www.freelancer.com/projects/writing/content-writer-tech-blog'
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
  hasMoreJobs = true; // Enable loading more jobs from API
  totalJobsLoaded = 0;
  isLoadingMore = false;
  
  // User data
  appliedJobs: string[] = ['1']; // User has applied to job 1
  favoriteJobs: string[] = ['2']; // User has favorited job 2
  freelancers: FreelancerUser[] = [];
  stats: FreelancerStats = {
    totalJobs: 4,
    applicationsSent: 1,
    activeProposals: 1,
    jobsWon: 0
  };

  constructor(
    private loadingController: LoadingController,
    private toastController: ToastController,
    private modalController: ModalController,
    private jobsService: JobsService,
    private combinedJobsService: CombinedJobsService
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
      // Fetch combined jobs from both Freelancer.com API and hirer-posted jobs
      this.combinedJobsService.getCombinedJobs('web development', 10, 0).subscribe({
        next: async (data) => {
          console.log('Combined data:', data);
          
          // Map JobItems to Job interface
          const mapped: Job[] = data.jobs.map((i) => ({
            id: i.id,
            title: i.title,
            description: i.description,
            company: i.source === 'freelancer' ? 'Freelancer.com' : 'Local Hirer',
            budget: i.budget ?? 0,
            category: i.category,
            skills: i.skills,
            duration: '—',
            postedDate: i.postedDate,
            proposals: i.proposals,
            status: 'open',
            freelancerUrl: i.freelancerUrl,
          }));

          console.log('Mapped jobs:', mapped);
          this.allJobs = mapped.length ? mapped : this.allJobs; // fallback to mock if empty
          this.totalJobsLoaded = this.allJobs.length;
          this.filteredJobs = [...this.allJobs];
          this.freelancers = data.freelancers;
          this.hasMoreJobs = data.jobs.length >= this.itemsPerPage;
          
          // Update stats
          this.stats.totalJobs = data.totalJobs;
          
          await loading.dismiss();
          this.isLoading = false;
        },
        error: async (err) => {
          console.error('Failed to load jobs from API', err);
          // Fallback to mock data on error
          this.filteredJobs = [...this.allJobs];
          await loading.dismiss();
          this.isLoading = false;
          this.presentToast('Using fallback jobs (API unavailable)', 'warning');
        },
      });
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
    if (this.isLoadingMore || !this.hasMoreJobs) {
      return;
    }

    this.isLoadingMore = true;
    this.currentPage++;

    try {
      // Calculate offset based on current page
      const offset = (this.currentPage - 1) * this.itemsPerPage;
      
      // Fetch more jobs from API with pagination
      this.jobsService.getFreelancerJobs('web development', this.itemsPerPage, offset).subscribe({
        next: async (items: JobItem[]) => {
          console.log('Loading more jobs - API Response:', items);
          
          if (items && items.length > 0) {
            // Map new items to Job interface
            const newJobs: Job[] = items.map((i) => ({
              id: i.id,
              title: i.title,
              description: i.description,
              company: 'Freelancer',
              budget: i.budget ?? 0,
              category: i.category,
              skills: i.skills,
              duration: '—',
              postedDate: i.postedDate,
              proposals: i.proposals,
              status: 'open',
              freelancerUrl: i.freelancerUrl,
            }));

            // Add new jobs to existing list
            this.allJobs = [...this.allJobs, ...newJobs];
            this.totalJobsLoaded += newJobs.length;
            this.filteredJobs = [...this.allJobs];
            
            // Check if we should enable load more button
            this.hasMoreJobs = newJobs.length >= this.itemsPerPage;
            
            this.presentToast(`Loaded ${newJobs.length} more jobs`, 'success');
          } else {
            this.hasMoreJobs = false;
            this.presentToast('No more jobs available', 'medium');
          }
          
          this.isLoadingMore = false;
        },
        error: async (err) => {
          console.error('Failed to load more jobs from API', err);
          this.hasMoreJobs = false;
          this.isLoadingMore = false;
          this.presentToast('Failed to load more jobs', 'danger');
        }
      });
    } catch (error) {
      console.error('Error loading more jobs:', error);
      this.isLoadingMore = false;
      this.presentToast('Error loading more jobs', 'danger');
    }
  }

  async viewJobDetails(job: Job) {
    console.log('Job object:', job);
    console.log('Freelancer URL:', job.freelancerUrl);
    
    // Prevent any default behavior
    event?.preventDefault();
    event?.stopPropagation();
    
    if (job.freelancerUrl && job.freelancerUrl.trim() !== '') {
      console.log('Opening Freelancer URL:', job.freelancerUrl);
      // Open the Freelancer.com job link in a new tab
      const newWindow = window.open(job.freelancerUrl, '_blank', 'noopener,noreferrer');
      if (newWindow) {
        this.presentToast('Opening job on Freelancer.com...', 'primary');
      } else {
        this.presentToast('Please allow popups to view job details', 'warning');
      }
    } else {
      console.log('No freelancerUrl found, using fallback');
      // Fallback: create a generic Freelancer.com search URL
      const searchUrl = `https://www.freelancer.com/search/projects/?q=${encodeURIComponent(job.title)}`;
      console.log('Opening search URL:', searchUrl);
      const newWindow = window.open(searchUrl, '_blank', 'noopener,noreferrer');
      if (newWindow) {
        this.presentToast(`Searching for "${job.title}" on Freelancer.com...`, 'primary');
      } else {
        this.presentToast('Please allow popups to view job details', 'warning');
      }
    }
  }

  async viewFreelancer(freelancer: FreelancerUser) {
    if (freelancer.freelancerUrl) {
      window.open(freelancer.freelancerUrl, '_blank');
      this.presentToast(`Opening ${freelancer.display_name}'s profile...`, 'primary');
    } else {
      this.presentToast(`Viewing ${freelancer.display_name}'s profile`, 'primary');
    }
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