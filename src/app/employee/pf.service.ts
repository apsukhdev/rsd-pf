import { environment } from 'src/environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { PF } from '../model/entity/pf';


@Injectable({
  providedIn: 'root'
})
export class PfService {
  pf?: PF[];
  //readonly baseURL='http://localhost:3000/api/employees/providentfund';
  readonly baseURL = environment.baseUrl;
  constructor(private http: HttpClient) { }

  public postPF(pf: PF[] = []) {
    return this.http.post(this.baseURL + '/providentfund', pf);
  }
 
  public updatePF(pf: PF):Observable<void> {//to disable, already saved data
    return this.http.put<void>(`${this.baseURL}/pf/${pf.pfDate}`,pf,{
      headers:new HttpHeaders({
        'Content-Type':'application/json'
      })
    })
   //.pipe(catchError(this.handleError));
  }
  getPFList(): Observable<any> {
    return this.http.get(this.baseURL + '/providentfund');
  }
  

}
