import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import jwtDecode from 'jwt-decode';

import { environment } from 'src/environments/environment';
import { User } from '../_models';
import { Role } from '../_models';
@Injectable({ providedIn: 'root' })
export class AuthenticationService {
    private userSubject: BehaviorSubject<User | null>;
    public user: Observable<User | null>;

    constructor(private router: Router, private http: HttpClient) {
        this.userSubject = new BehaviorSubject(JSON.parse(localStorage.getItem('user')!));
        this.user = this.userSubject.asObservable();
    }

    public get userValue() {
        return this.userSubject.value;
    }

    login(username: string, password: string) {
        return this.http.post<any>(`${environment.apiUrl}/users/authenticate`, { username, password })
            .pipe(map(user => {
                // store user details and jwt token in local storage to keep user logged in between page refreshes
                localStorage.setItem('user', JSON.stringify(user));
                this.userSubject.next(user);
                return user;
            }));
    }

    logout() {
        // remove user from local storage to log user out
        localStorage.removeItem('user');
        this.userSubject.next(null);
        this.router.navigate(['/login']);
    }
     public getToken(): string | null {
        const user = this.userValue;
        return user && user.token ? user.token : null;
    }

  /* public getDecodedToken(): any {
    try {
        const token = this.getToken();
        return token ? jwtDecode(token) : null;
    } catch (error) {
        console.error('Error decoding token:', error);
        this.logout();
        return null;
    }
}*/
        public getDecodedToken(): any {
            const token = this.getToken();
            //console.log('Retrieved token:', token); // Check what value is being returned
            if (token) {
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(
                    atob(base64)
                        .split('')
                        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                        .join('')
                );
              //  console.log('Decoded Payload:', jsonPayload); // Check if decoding works as expected
                return JSON.parse(jsonPayload);
            }
            console.log('Token is null or invalid');
            return null;
        }
        
    public getUserRole(): string | null {
        const decodedToken = this.getDecodedToken();
       // console.log('decoded token ',decodedToken.role)
        return decodedToken?.role || null;
    }
    public isAdmin(): boolean {
        return this.getUserRole() === Role.Admin;
    }

    public isSalary(): boolean {
        return this.getUserRole() === Role.Salary;
    }
    public isFee(): boolean {
        return this.getUserRole() === Role.Fee;
    }
    public isLeave(): boolean {
        return this.getUserRole() === Role.Leave;
    }
}