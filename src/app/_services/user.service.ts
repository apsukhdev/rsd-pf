import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { User } from '../_models';
@Injectable({ providedIn: 'root' })
export class UserService {
    private apiUrl=environment.apiUrl;
    constructor(private http: HttpClient) { }

    /*getAll() {
        return this.http.get<User[]>(`${environment.apiUrl}/users`);
    }

    getById(id: number) {
        return this.http.get<User>(`${environment.apiUrl}/users/${id}`);
    }*/
        authenticate(username: string, password: string): Observable<any> {
          
            return this.http.post<any>(`${this.apiUrl}/users/backendauthenticate`, { username, password })
              .pipe(map(user => {
                // store user details and jwt token in local storage to keep user logged in
                localStorage.setItem('user', JSON.stringify(user));
                return user;
              }));
          }
        
          logout() {
            // remove user from local storage to log user out
            localStorage.removeItem('user');
          }
        
        /*  getAll(): Observable<User[]> {
            return this.http.get<User[]>(`${this.apiUrl}/users`);
          }
        
          getById(id: number): Observable<User> {
            return this.http.get<User>(`${this.apiUrl}/users/${id}`);
          }*/
}