import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';


interface StaffCategory {
  value: number;
  label: string;
}

@Injectable({
  providedIn: 'root'
})
export class StaffCategoryService {
  private jsonUrl = environment.jsonUrl;

  constructor(private http: HttpClient) {}

  getStaffCategories(): Observable<StaffCategory[]> {
    return this.http.get<StaffCategory[]>(this.jsonUrl);
  }
  
}