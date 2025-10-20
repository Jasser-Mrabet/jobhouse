import { Injectable } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { JobsService, JobItem, FreelancerUser } from './jobs.service';
import { JobPostsService } from './job-posts.service';

@Injectable({ providedIn: 'root' })
export class CombinedJobsService {
  constructor(
    private jobsService: JobsService,
    private jobPostsService: JobPostsService
  ) {}

  // Get combined jobs from both Freelancer.com API and hirer-posted jobs
  getCombinedJobs(query: string, limit = 10, offset = 0): Observable<{
    jobs: JobItem[],
    freelancers: FreelancerUser[],
    totalJobs: number
  }> {
    console.log('Fetching combined jobs...');
    return forkJoin({
      apiJobs: this.jobsService.getFreelancerJobsDirect(query, limit, offset),
      hirerJobs: this.jobPostsService.getAllJobPosts(),
      freelancers: this.jobsService.getFreelancersDirect(['web-development'], 5)
    }).pipe(
      map(({ apiJobs, hirerJobs, freelancers }) => {
        console.log('API Jobs:', apiJobs);
        console.log('Hirer Jobs:', hirerJobs);
        console.log('Freelancers:', freelancers);
        
        // Convert hirer jobs to JobItem format
        const hirerJobItems: JobItem[] = hirerJobs.map(job => ({
          id: job.id,
          title: job.title,
          description: job.description,
          budget: job.budget,
          category: job.category,
          skills: job.skills,
          postedDate: job.createdAt,
          proposals: 0, // Hirer jobs don't have proposals yet
          freelancerUrl: undefined,
          source: 'hirer' as const
        }));

        console.log('Converted Hirer Jobs:', hirerJobItems);

        // Combine and sort jobs (API jobs first, then hirer jobs)
        const combinedJobs = [...apiJobs, ...hirerJobItems];
        const totalJobs = combinedJobs.length;

        console.log('Combined Jobs:', combinedJobs);
        console.log('Total Jobs:', totalJobs);

        return {
          jobs: combinedJobs,
          freelancers,
          totalJobs
        };
      })
    );
  }

  // Load more jobs with pagination
  loadMoreJobs(query: string, currentJobs: JobItem[], limit = 10, offset = 0): Observable<{
    newJobs: JobItem[],
    hasMore: boolean
  }> {
    return this.jobsService.getFreelancerJobsDirect(query, limit, offset).pipe(
      map(newApiJobs => {
        // Check if we have more hirer jobs to add
        const hirerJobsCount = currentJobs.filter(job => job.source === 'hirer').length;
        const hasMoreHirerJobs = hirerJobsCount < 10; // Assuming max 10 hirer jobs for demo
        
        return {
          newJobs: newApiJobs,
          hasMore: newApiJobs.length >= limit || hasMoreHirerJobs
        };
      })
    );
  }
}
