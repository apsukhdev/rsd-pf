import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SummaryService {
  readonly baseURL = environment.baseFeeUrl;
  constructor(private http: HttpClient) { }
 public postSummary(summary:any){
    return this.http.post(this.baseURL+'/summary',summary);
  }
  public postPayment(payment:any){
    return this.http.post(this.baseURL+'/student-payment',payment);
  }
public getClasses():Observable<any>{
  return this.http.get<any>(this.baseURL+`/classes/`);
}
public getSessions():Observable<any>{
  return this.http.get<any>(this.baseURL+`/session/`);
}
public getPaymentsForRollNo(sessionId:string,rollNo:string):Observable<any>{
  return this.http.get<any>(this.baseURL+`/student-class/by-rollno-and-sessionid/${rollNo}/${sessionId}`);
}
public getSubHeadFeesForClassAndSession(sessionId:string,classId:string):Observable<any>{
  return this.http.get<any>(this.baseURL+`/sub-head-fees/${sessionId}/${classId}`);
}
public getSummaryAndSubHeadFees(sessionId:string,classId:string,rollNo:string):Observable<any>{
  return this.http.get<any>(this.baseURL+`/summary/sub-head-fees/${sessionId}/${classId}/${rollNo}`);
}
public getSummaryByDate(tDate:string, excludeAdjust: boolean):Observable<any>{
  const params = new HttpParams().set('excludeAdjust', excludeAdjust.toString());
  return this.http.get<any>(this.baseURL+`/summary/by-date/${tDate}`, { params });
}
public getDayBookByDate(tDate:string, excludeAdjust: boolean):Observable<any>{
  const params = new HttpParams().set('excludeAdjust', excludeAdjust.toString());
  return this.http.get<any>(this.baseURL+`/day-book/by-date/${tDate}`, { params });
}
}
