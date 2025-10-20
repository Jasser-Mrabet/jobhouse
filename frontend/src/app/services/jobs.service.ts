import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, forkJoin } from 'rxjs';
import { environment } from '../../environments/environment';

export interface FreelancerProjectRaw {
  id: number;
  title: string;
  preview_description?: string;
  jobs?: { name: string }[];
  time_submitted?: number;
  currency?: { code: string };
  budget?: { minimum?: number; maximum?: number };
  bid_stats?: { bid_count?: number };
  owner_id?: number;
  url?: string;
  seo_url?: string;
}

export interface FreelancerApiResponse {
  result?: { projects?: FreelancerProjectRaw[] };
  projects?: FreelancerProjectRaw[]; // fallback shape
}

export interface JobItem {
  id: string;
  title: string;
  description: string;
  budget: number | null;
  category: string;
  skills: string[];
  postedDate: string;
  proposals: number;
  freelancerUrl?: string;
  source: 'freelancer' | 'hirer'; // Track if job is from API or hirer
}

export interface FreelancerUser {
  id: number;
  username: string;
  display_name: string;
  country: string;
  profile_picture?: string;
  jobs: string[];
  reputation: number;
  freelancerUrl: string;
}

@Injectable({ providedIn: 'root' })
export class JobsService {
  private readonly apiBase = `${environment.apiBaseUrl}/jobs`;
  private readonly freelancerApiBase = 'https://www.freelancer.com/api';

  constructor(private http: HttpClient) {}

  getFreelancerJobs(query: string, limit = 10, offset = 0): Observable<JobItem[]> {
    const url = `${this.apiBase}/freelancer?q=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}`;
    return this.http.get<FreelancerApiResponse>(url).pipe(
      map((resp) => {
        const projects = resp?.result?.projects ?? resp?.projects ?? [];
        return (projects || []).map((p) => this.mapProject(p));
      })
    );
  }

  // Direct API calls to Freelancer.com
  getFreelancerJobsDirect(query: string, limit = 10, offset = 0): Observable<JobItem[]> {
    const url = `${this.freelancerApiBase}/projects/0.1/projects/active/?limit=${limit}&query=${encodeURIComponent(query)}&offset=${offset}`;
    return this.http.get<FreelancerApiResponse>(url).pipe(
      map((resp) => {
        const projects = resp?.result?.projects ?? resp?.projects ?? [];
        return projects.map((p) => this.mapProject(p, 'freelancer'));
      })
    );
  }

  getFreelancersDirect(jobs: string[] = ['web-development'], limit = 5): Observable<FreelancerUser[]> {
    const jobsParam = jobs.map(job => `jobs[]=${encodeURIComponent(job)}`).join('&');
    const url = `${this.freelancerApiBase}/users/0.1/users/directory/?limit=${limit}&${jobsParam}`;
    return this.http.get<any>(url).pipe(
      map((resp) => {
        const users = resp?.result?.users ?? resp?.users ?? [];
        return users.map((u: any) => this.mapFreelancer(u));
      })
    );
  }

  // Get both jobs and freelancers
  getJobsAndFreelancers(query: string, limit = 10, offset = 0): Observable<{jobs: JobItem[], freelancers: FreelancerUser[]}> {
    return forkJoin({
      jobs: this.getFreelancerJobsDirect(query, limit, offset),
      freelancers: this.getFreelancersDirect(['web-development'], 5)
    });
  }

  private mapProject(p: FreelancerProjectRaw, source: 'freelancer' | 'hirer' = 'freelancer'): JobItem {
    const postedDate = p.time_submitted ? new Date(p.time_submitted * 1000).toISOString() : new Date().toISOString();
    const skills = (p.jobs || []).map((j) => j.name);
    const budget = p.budget?.maximum ?? p.budget?.minimum ?? null;
    const category = skills[0] || 'web-development';
    const freelancerUrl = p.url || p.seo_url || `https://www.freelancer.com/projects/${p.id}`;
    return {
      id: String(p.id),
      title: p.title,
      description: p.preview_description || '',
      budget,
      category,
      skills,
      postedDate,
      proposals: p.bid_stats?.bid_count ?? 0,
      freelancerUrl,
      source
    };
  }

  private mapFreelancer(u: any): FreelancerUser {
    return {
      id: u.id,
      username: u.username,
      display_name: u.display_name,
      country: u.country,
      profile_picture: u.profile_picture,
      jobs: u.jobs || [],
      reputation: u.reputation || 0,
      freelancerUrl: `https://www.freelancer.com/u/${u.username}`
    };
  }
}


