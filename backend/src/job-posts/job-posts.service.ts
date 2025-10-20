import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JobPost } from './entities/job-post.entity';
import { CreateJobPostDto } from './dto/create-job-post.dto';

@Injectable()
export class JobPostsService {
  constructor(
    @InjectRepository(JobPost)
    private jobPostRepository: Repository<JobPost>,
  ) {}

  async create(createJobPostDto: CreateJobPostDto, hirerId: string): Promise<JobPost> {
    const jobPost = this.jobPostRepository.create({
      ...createJobPostDto,
      hirerId,
    });
    return this.jobPostRepository.save(jobPost);
  }

  async findAll(): Promise<JobPost[]> {
    return this.jobPostRepository.find({
      relations: ['hirer'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<JobPost | null> {
    return this.jobPostRepository.findOne({
      where: { id },
      relations: ['hirer'],
    });
  }

  async findByHirer(hirerId: string): Promise<JobPost[]> {
    return this.jobPostRepository.find({
      where: { hirerId },
      order: { createdAt: 'DESC' },
    });
  }
}
