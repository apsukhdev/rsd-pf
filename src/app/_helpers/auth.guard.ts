import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthenticationService } from '../_services';
import { Role } from '../_models';  // Make sure you import the Role enum

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
    constructor(private authService: AuthenticationService,private router: Router) 
    { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
        const userRole = this.authService.getUserRole() as Role;
        const userToken = this.authService.getToken();
    
        // Check if the user is authenticated (has a valid token)
        if (!userToken) {
            if (state.url !== '/login') {
                this.router.navigate(['/login']);
            }
            return false;
        }
    
        // Retrieve allowed roles from route data
        const allowedRoles = route.data['roles'] as Role[] | undefined;
    
        // If no roles are defined, allow access (optional, based on your use case)
        if (!allowedRoles) {
            return true;
        }
    
        // Check if the user's role matches one of the allowed roles
        if (allowedRoles.includes(userRole)) {
            return true;
        }
    
        // If user is not authorized, navigate to /unauthorized
        if (state.url !== '/unauthorized') {
            this.router.navigate(['/unauthorized']);
        }
    
        return false;
    }
}    