import { environment } from 'src/environments/environment';
import { Injectable } from '@angular/core';

import { HttpClient,HttpErrorResponse,HttpParams  } from '@angular/common/http';
import { Employee} from '../model/entity/employee';
import { retry,catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  selectedEmployee?:Employee;
  reportType:string='';
  employee?:Employee[];
  readonly baseURL=environment.baseUrl;
  constructor(private http:HttpClient) { }
    public postEmployee(employee:Employee){
      return this.http.post(this.baseURL+'/employee',employee).pipe(catchError(this.handleError));
    }
    getEmployeeList():Observable<any>{
      return this.http.get<any>(this.baseURL+'/employee').pipe(retry(2),catchError(this.handleError));
    }
    getEmpployee(_id:string){
      return this.http.get<Employee>(this.baseURL+`/employee/${_id}`).pipe(catchError(this.handleError));
    }
    putEmployee(bill:Employee){
      return this.http.put(this.baseURL+`/employee/${bill.id}`,bill).pipe(catchError(this.handleError));
    }
    deleteEmployee(_id:string){
      return this.http.delete(this.baseURL+`/employee/${_id}`).pipe(catchError(this.handleError));
    }
    getEmployeeListWithReportType():Observable<any>{
      return this.http.get(this.baseURL+'/employeereporttype/'+this.reportType).pipe(retry(2),catchError(this.handleError));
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
