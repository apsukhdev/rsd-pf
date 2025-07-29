import { environment } from 'src/environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { EmployeePF } from '../model/view/employee-pf';
import { PfService } from './pf.service';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  empPF?: EmployeePF[];
  salaryHead: string = '';
  pfMonth: string = '';
  pfType: string = '';
  reportType:string='';
  startMonth:string='';
  endMonth:string='';
  empId:number=0;
  //readonly baseURL='http://localhost:3000/api/employees/report/';
  readonly baseURL = environment.baseUrl ;
  constructor(private http: HttpClient) { }
  getMonthlyReport(): Observable<any> {
    var params = {
      'pfMonth': this.pfMonth,
      'reportType':this.reportType
    }
    return this.http.get(this.baseURL+ '/report', { params: params });
  }
  /*disableSavedData(): Observable<any> {
    var params = { 'pfMonth': this.pfMonth }
    return this.http.put(this.baseURL+"/pf/", { params: params });
  }*/
  getAnnualReport(): Observable<any> {
    var params = {
      'startMonth': this.startMonth,
      'endMonth':this.endMonth,
      'empId':this.empId,
    }
    return this.http.get(this.baseURL+'/pfannually/', { params: params });
  }
  getAnnualReportConsolidated(): Observable<any> {
    var params = {
      'startMonth': this.startMonth,
      'endMonth':this.endMonth,
      'reportType':this.reportType,
    }
    return this.http.get(this.baseURL+'/pfannuallyconsolidated/', { params: params });
  }
 getECR(pfMonth: String, _id: string): Observable<any> {
    return this.http.get<any>(this.baseURL + `/pf/ecr/${pfMonth}/${_id}`);
  }
}
