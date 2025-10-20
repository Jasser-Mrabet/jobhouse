import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosResponse } from 'axios';

@Injectable()
export class JobsService {
  private readonly baseUrl = 'https://www.freelancer.com/api/projects/0.1/projects/active/';

  constructor(private readonly http: HttpService, private readonly config: ConfigService) {}

  async fetchFreelancerJobs(query: string, limit: number, offset: number = 0) {
    const apiKey = this.config.get<string>('FREELANCER_API_KEY');
    const url = `${this.baseUrl}?limit=${encodeURIComponent(limit)}&query=${encodeURIComponent(query)}&offset=${encodeURIComponent(offset)}`;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (apiKey) headers['Freelancer-Api-Key'] = apiKey;

    console.log(`Fetching jobs: query="${query}", limit=${limit}, offset=${offset}`);
    const resp: AxiosResponse<any> = await firstValueFrom(this.http.get(url, { headers }));
    console.log(`API Response: ${resp.data?.result?.projects?.length || 0} projects found`);
    return resp.data;
  }
}


