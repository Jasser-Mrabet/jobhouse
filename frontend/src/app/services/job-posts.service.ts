import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface JobPost {
  title: string;
  description: string;
  budget: number;
  category: string;
  skills: string[];
  duration: string;
  company: string;
}

export interface JobPostResponse {
  id: string;
  title: string;
  description: string;
  budget: number;
  category: string;
  skills: string[];
  duration: string;
  company: string;
  status: string;
  proposalsCount: number;
  createdAt: string;
  hirer: {
    id: string;
    name: string;
    email: string;
  };
}

@Injectable({ providedIn: 'root' })
export class JobPostsService {
  private readonly apiBase = `${environment.apiBaseUrl}/job-posts`;

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');
    console.log('JWT Token:', token ? 'Present' : 'Missing');
    
    if (!token) {
      throw new Error('No authentication token found. Please log in first.');
    }
    
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  createJobPost(jobPost: JobPost): Observable<JobPostResponse> {
    return this.http.post<JobPostResponse>(this.apiBase, jobPost, {
      headers: this.getAuthHeaders()
    });
  }

  getAllJobPosts(): Observable<JobPostResponse[]> {
    return this.http.get<JobPostResponse[]>(this.apiBase);
  }

  getMyJobPosts(): Observable<JobPostResponse[]> {
    return this.http.get<JobPostResponse[]>(`${this.apiBase}/my-jobs`, {
      headers: this.getAuthHeaders()
    });
  }
}
