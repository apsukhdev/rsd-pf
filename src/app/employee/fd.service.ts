import { environment } from 'src/environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { FD } from '../model/entity/fd';

@Injectable({
  providedIn: 'root'
})
export class FdService {
  fd?: FD[];
  //readonly baseURL='http://localhost:3000/api/employees/providentfund';
  readonly baseURL = environment.baseUrl;
  constructor(private http: HttpClient) { }
  public postFD(fd: FD[] = []) {
    return this.http.post(this.baseURL + '/fd', fd);
  }
  public updateFD(fd: FD): Observable<void> {//to disable, already saved data
    return this.http.put<void>(`${this.baseURL}/fd/${fd.id}`, fd, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    })
    //.pipe(catchError(this.handleError)); 
  }
  getFDList(id: number): Observable<any> {
    return this.http.get(this.baseURL + `/empfds/${id}`);
  }
  getEmployeeFDs(id: number): Observable<any> {
    return this.http.get<FD>(this.baseURL + `/empfds/${id}`).pipe(catchError(this.handleError));;
  }
  putFD(fd: FD) {
    return this.http.put(this.baseURL + `/fd/${fd.id}`, fd).pipe(catchError(this.handleError));;
  }
  deleteFD(id: number) {
    return this.http.delete(this.baseURL + `/fd/${id}`).pipe(catchError(this.handleError));
  }
  private handleError(errorResponse: HttpErrorResponse) {
    if (errorResponse.error instanceof ErrorEvent) {
      console.error('Client Side Error: ', errorResponse.error.message);
    } else {
      console.error('Server Side Error: ', errorResponse)
    }
    return new Observable();
  }
}
