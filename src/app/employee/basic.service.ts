import { environment } from 'src/environments/environment';
import { ErrorHandler, Injectable } from '@angular/core';
import { HttpClient,HttpErrorResponse,HttpParams  } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
// import 'rxjs/add/observable/of';
// import 'rxjs/add/operator/delay';
// import 'rxjs/add/operator/map';
import { Basic } from '../model/entity/basic';


@Injectable({
  providedIn: 'root'
})
export class BasicService {
  selectedBasic?: Basic;
  basic?: Basic[];
  reportType?:number;
  readonly baseURL = environment.baseUrl;
  constructor(private http: HttpClient) { }
  public postBasic(basic: Basic) {
    return this.http.post(this.baseURL + '/basic', basic);
  }
  getBasicList(): Observable<any> {
    return this.http.get(this.baseURL).pipe(catchError(this.handleError));
  }
  getBasicListWithEName(pfMonth:String,_id:number): Observable<any> {
    
    //return this.http.get(this.baseURL + '/pf',{ params: params });
    return this.http.get<any>(this.baseURL+`/pfreport/${pfMonth}/${_id}`).pipe(catchError(this.handleError));;
  }
  getBasic(_id: string): Observable<any> {

    return this.http.get<Basic>(this.baseURL + `/basic/${_id}`).pipe(catchError(this.handleError));;
  }
  putBasic(basic: Basic) {
    return this.http.put(this.baseURL + `/basic/${basic.id}`, basic).pipe(catchError(this.handleError));;
  }
  deleteBasic(_id: string) {
    return this.http.delete(this.baseURL + `/basic/${_id}`).pipe(catchError(this.handleError));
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
