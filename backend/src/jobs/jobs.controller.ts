import { Controller, Get, Query } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { Public } from '../auth/public-strategy';

@Public()
@Controller('api/jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Get('freelancer')
  async getFreelancerJobs(
    @Query('q') q: string = 'web development', 
    @Query('limit') limit = '10',
    @Query('offset') offset = '0'
  ) {
    return this.jobsService.fetchFreelancerJobs(q, parseInt(limit), parseInt(offset));
  }
}


