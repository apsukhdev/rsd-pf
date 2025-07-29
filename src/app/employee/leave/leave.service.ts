import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { Leave } from 'src/app/model/entity/leave';
import { LeaveTaken } from 'src/app/model/entity/leave-taken';
import { firstValueFrom } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  readonly baseURL = environment.baseUrl;

  constructor(private http: HttpClient) { }
  public getStaffCategory(): Observable<any> {
    return this.http.get<any>(this.baseURL + `/staff-category-master-for-leave`);
  }
  public getLeaveCategoryStaffList(category: number): Observable<any> {
    return this.http.get<any>(this.baseURL + `/staff-list-for-leave/` + category);
  }
  public postLeave(leave: Leave[] = []) {
    return this.http.post(this.baseURL + '/leave', leave);
  }
  public postEmployeeLeave(leaveTaken: LeaveTaken) {
    return this.http.post(this.baseURL + '/leave-taken', leaveTaken);
  }
  public putEmployeeLeave(leaveTaken: LeaveTaken, id: number) {
    return this.http.put(`${this.baseURL}/leave-taken/${id}`, leaveTaken);
  }
  public getEmployeeLeavesAllocated(id: number) {
    return this.http.get(this.baseURL + `/leave/${id}`);
  }
  public getEmployeeLeavesTaken(id: number) {
    return this.http.get(this.baseURL + `/leave-taken/${id}`);
  }
  /*public getLeaveStatus(leaveCategory:number,startDate:Date){
    return this.http.get(`${this.baseURL}/leave-status/${startDate}/${leaveCategory}`);
  }*/
  async getLeaveStatus(leaveCategory: number, startDate: Date): Promise<boolean> {
    const url = `${this.baseURL}/leave-status/${startDate}/${leaveCategory}`;
    console.log(this.http.get<boolean>(url));
    return await firstValueFrom(this.http.get<boolean>(url));
  }
}
