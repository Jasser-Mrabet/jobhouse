import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';

@Module({
  imports: [HttpModule, ConfigModule],
  controllers: [JobsController],
  providers: [JobsService],
})
export class JobsModule {}


