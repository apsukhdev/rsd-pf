import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GrantLeaveComponent } from './grant-leave.component';

describe('GrantLeaveComponent', () => {
  let component: GrantLeaveComponent;
  let fixture: ComponentFixture<GrantLeaveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GrantLeaveComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GrantLeaveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
