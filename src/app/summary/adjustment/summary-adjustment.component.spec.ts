import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SummaryAdjustmentComponent } from './summary-adjustment.component';

describe('AdjustmentComponent', () => {
  let component: SummaryAdjustmentComponent;
  let fixture: ComponentFixture<SummaryAdjustmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SummaryAdjustmentComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SummaryAdjustmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
