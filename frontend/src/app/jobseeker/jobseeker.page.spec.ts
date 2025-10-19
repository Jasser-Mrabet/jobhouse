import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobseekerPage } from './jobseeker.page';

describe('JobseekerPage', () => {
  let component: JobseekerPage;
  let fixture: ComponentFixture<JobseekerPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(JobseekerPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
