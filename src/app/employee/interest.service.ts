import { environment } from 'src/environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';

import { Interest } from '../model/entity/interest';
@Injectable({
  providedIn: 'root'
})
export class InterestService {
  startMonth:string='';
  endMonth:string='';
  //empId:string='';
  interest?: Interest[];
  //readonly baseURL='http://localhost:3000/api/employees/providentfund';
  readonly baseURL = environment.baseUrl;
  constructor(private http: HttpClient) { }

  public postInterest(interest: Interest) {
    return this.http.post(this.baseURL + '/interest', interest);
  }
 
  public update(_id:number,interest: Interest):Observable<void> {
    return this.http.put<void>(`${this.baseURL}/interest/${_id}`,interest,{
      headers:new HttpHeaders({
        'Content-Type':'application/json'
      })
    })
   //.pipe(catchError(this.handleError));
  }
  getInterestByEmpId(_empId:number): Observable<any> {
    var params = {
      'startMonth': this.startMonth,
      'endMonth':this.endMonth,
      'empId':_empId,
    }
    //return this.http.get(this.baseURL+'/pfannually/', { params: params });

    return this.http.get(this.baseURL + `/interest-employee/${_empId}`, { params: params });
  }
  getInterestByEmpIdDate(_empId:number): Observable<any> {
    var params = {
      'startMonth': this.startMonth,
      'endMonth':this.endMonth,
      'empId':_empId,
    }
    return this.http.get(this.baseURL + `/interest-employee-date/${_empId}`,{params:params});
  }
  delete(_id:string){
    return this.http.delete(this.baseURL+`/interest/${_id}`);
  }
  

}
