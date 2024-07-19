import { environment } from 'src/environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { Arrear} from '../model/entity/arrear';
@Injectable({
  providedIn: 'root'
})
export class ArrearService {
  startMonth:string='';
  endMonth:string='';
  arrear?: Arrear[];
  //readonly baseURL='http://localhost:3000/api/employees/providentfund';
  readonly baseURL = environment.baseUrl;
  constructor(private http: HttpClient) { }

  public post(arrear: Arrear) {
    return this.http.post(this.baseURL + '/arrear', arrear);
  }
 
  public update(_id:number,arrear: Arrear):Observable<void> {
    return this.http.put<void>(`${this.baseURL}/arrear/${_id}`,arrear,{
      headers:new HttpHeaders({
        'Content-Type':'application/json'
      })
    })
   //.pipe(catchError(this.handleError));
  }
  getArrearByEmpId(_empId:number): Observable<any> {
   /* var params = {
      'startMonth': this.startMonth,
      'endMonth':this.endMonth,
      'empId':_empId,
    }*/
    return this.http.get(this.baseURL + `/arrear-employee/${_empId}`);
  }
  getArrearByEmpIdDate(_empId:number): Observable<any> {
    var params = {
      'startMonth': this.startMonth,
      'endMonth':this.endMonth,
      'empId':_empId,
    }
    
    return this.http.get(this.baseURL + `/arrear-employee-date/${_empId}`,{params:params});
  }
  delete(_id:string){
    return this.http.delete(this.baseURL+`/arrear/${_id}`);
  }
  

}
