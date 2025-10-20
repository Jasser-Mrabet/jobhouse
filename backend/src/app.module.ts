import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtStrategy } from './auth/JwtStrategy';
import { LocalStrategy } from './auth/local.strategy';
import { JwtGuard } from './auth/jwt/jwt.guard';
import { User } from './user/entities/user.entity';
import { JobPost } from './job-posts/entities/job-post.entity';
import { JobsModule } from './jobs/jobs.module';
import { JobPostsModule } from './job-posts/job-posts.module';


@Module({
  imports: [
    // Serve static files from the 'uploads' directory
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'), // Path to the uploads directory
      serveRoot: '/uploads', // URL path to serve the files from
    }),

    // Configure TypeORM for PostgreSQL using environment variables
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: parseInt(configService.get<string>('DB_PORT', '5432')),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'postgres'),
        database: configService.get<string>('DB_NAME', 'jobhouse'),
        entities: [User, JobPost],
        autoLoadEntities: true,
        synchronize: true, // Disable in production
      }),
    }),

    // Configuration module
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Import feature modules
    UserModule,
   
    AuthModule,
    JobsModule,
    JobPostsModule,
  
    
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtGuard,
    },
    JwtStrategy,
    LocalStrategy,
  ],
})
export class AppModule {}
