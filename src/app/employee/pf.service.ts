import { environment } from 'src/environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { PF } from '../model/entity/pf';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PfService {
  pf?: PF[];
  readonly baseURL = environment.baseUrl;
  constructor(private http: HttpClient) { }

  public postPF(pf: PF[] = []) {
    return this.http.post(`${this.baseURL}/providentfund`, pf);
  }

  public updatePF(pf: PF): Observable<void> {//to disable, already saved data
    return this.http.put<void>(`${this.baseURL}/pf/${pf.pfDate}`, pf, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    })
  }
  getPFList(): Observable<any> {
    return this.http.get(`${this.baseURL}/providentfund`);
  }
  getPFSaved(pfMonth: String, _id: number): Observable<any> {
    return this.http.get<any>(this.baseURL + `/pf-saved/${pfMonth}/${_id}`);
  }
  async getPFStatus(dt: string, reportType: number): Promise<boolean> {
    const url = `${this.baseURL}/pf-status/${dt}/${reportType}`;
    console.log(this.http.get<boolean>(url));
    return await firstValueFrom(this.http.get<boolean>(url));
  }
}
