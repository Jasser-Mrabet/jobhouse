import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { JobPostsService } from './job-posts.service';
import { CreateJobPostDto } from './dto/create-job-post.dto';
import { JwtGuard } from '../auth/jwt/jwt.guard';
import { Public } from '../auth/public-strategy';

@Controller('api/job-posts')
export class JobPostsController {
  constructor(private readonly jobPostsService: JobPostsService) {}

  @Post()
  @UseGuards(JwtGuard)
  create(@Body() createJobPostDto: CreateJobPostDto, @Request() req) {
    return this.jobPostsService.create(createJobPostDto, req.user.id);
  }

  @Get()
  @Public()
  findAll() {
    return this.jobPostsService.findAll();
  }

  @Get('my-jobs')
  @UseGuards(JwtGuard)
  findMyJobs(@Request() req) {
    return this.jobPostsService.findByHirer(req.user.id);
  }
}
