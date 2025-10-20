import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity('job_posts')
export class JobPost {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column('decimal', { precision: 10, scale: 2 })
  budget: number;

  @Column()
  category: string;

  @Column('simple-array')
  skills: string[];

  @Column()
  duration: string;

  @Column()
  company: string;

  @Column({ default: 'open' })
  status: 'open' | 'closed' | 'in-progress';

  @Column({ default: 0 })
  proposalsCount: number;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'hirerId' })
  hirer: User;

  @Column()
  hirerId: string;
}
