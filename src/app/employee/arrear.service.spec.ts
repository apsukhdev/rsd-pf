import { TestBed } from '@angular/core/testing';

import { ArrearService } from './arrear.service';

describe('ArrearService', () => {
  let service: ArrearService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ArrearService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
