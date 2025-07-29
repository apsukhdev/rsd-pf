import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from './_services';
import { User, Role } from './_models';
import jwtDecode from 'jwt-decode';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'pf';
  user: User | null = null;
  isAdmin: boolean = false;
  isSalary: boolean = false;
  isFee: boolean = false;
  isLeave: boolean = false;
  constructor(private authenticationService: AuthenticationService) {
    this.authenticationService.user.subscribe(user => {
      this.user = user;
      this.updateRoles(); // ⬅️ This ensures role flags update on login/logout
    });
  }
  ngOnInit() {
    this.updateRoles();
  }
  updateRoles() {
    this.isAdmin = this.authenticationService.isAdmin();
    this.isSalary = this.authenticationService.isSalary();
    this.isFee = this.authenticationService.isFee();
    this.isLeave = this.authenticationService.isLeave();
    console.log('admin:', this.isAdmin, 'salary:', this.isSalary, 'fee:', this.isFee, 'leave:', this.isLeave);
  }

  logout() {
    this.authenticationService.logout();
  }
}
