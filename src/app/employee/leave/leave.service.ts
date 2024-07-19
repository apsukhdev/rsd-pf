import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { Leave } from 'src/app/model/entity/leave';
import { LeaveTaken } from 'src/app/model/entity/leave-taken';
@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  readonly baseURL = environment.baseUrl;

  constructor(private http: HttpClient) { }
  public getStaffCategory(): Observable<any> {
    return this.http.get<any>(this.baseURL + `/staff-category-master-for-leave`);
  }
  public getLeaveCategoryStaffList(category:number): Observable<any> {
    return this.http.get<any>(this.baseURL + `/staff-list-for-leave/`+category);
  }
  public postLeave(leave: Leave[]=[]) {
    return this.http.post(this.baseURL + '/leave', leave);
  }
  public postEmployeeLeave(leaveTaken: LeaveTaken) {
    return this.http.post(this.baseURL + '/leave-taken', leaveTaken);
  }
  public getEmployeeLeavesAllocated(id:number) {
    return this.http.get(this.baseURL + `/leave/${id}`);
  }
  public getEmployeeLeavesTaken(id:number) {
    return this.http.get(this.baseURL + `/leave-taken/${id}`);
  }
}
