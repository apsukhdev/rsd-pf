import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FeeService {
  readonly baseURL = environment.baseFeeUrl;
  constructor(private http: HttpClient) { }
public getClasses():Observable<any>{
  return this.http.get<any>(this.baseURL+`/classes/`);
}
public getSessions():Observable<any>{
  return this.http.get<any>(this.baseURL+`/session/`);
}

public getClassesFee(params:any):Observable<any>{
 
 // console.log(params);
  return this.http.get<any>(this.baseURL+`/classes-fee/`,{params});
  //return this.http.put(this.baseURL + `/classes-fee/`, classId).pipe(catchError(this.handleError));;
}
public getClassesFeeAccountWise(params: any): Observable<any> {
  return this.http.get<any>(`${this.baseURL}/classes-fee-account-wise/`, { params });
}

public getClassesFeeHeadWise(params:any):Observable<any>{
 
 // console.log(params);
   return this.http.get<any>(`${this.baseURL}/classes-fee-head-wise/`,{ params });
  //return this.http.put(this.baseURL + `/classes-fee/`, classId).pipe(catchError(this.handleError));;
}
//added on 10-08-2024
public getClassCategoryHeadWiseFee(params:any):Observable<any>{
  
 // console.log(params);
  return this.http.get<any>(this.baseURL+`/classes-fee-class-category-head-wise/`,{params});
  //return this.http.put(this.baseURL + `/classes-fee/`, classId).pipe(catchError(this.handleError));;
}
public getSessionName(params:any):Observable<any>{
  
 // console.log(params);
  return this.http.get<any>(this.baseURL+`/session-name/`,{params});
  //return this.http.put(this.baseURL + `/classes-fee/`, classId).pipe(catchError(this.handleError));;
}

private handleError(errorResponse:HttpErrorResponse){
  if(errorResponse.error instanceof ErrorEvent){
    console.error('Client Side Error: ',errorResponse.error.message);
  }else{ 
    console.error('Server Side Error: ',errorResponse)
  }
  return new Observable();
}
}

