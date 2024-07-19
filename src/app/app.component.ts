import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from './_services';
import { User, Role } from './_models';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'pf';
  user: User|null;

  constructor(private authenticationService: AuthenticationService) {
    this.user = null; 
      this.authenticationService.user.subscribe(x => this.user = x);
  }

  get isAdmin() {
      return this.user && this.user.role === Role.Admin;
  }
  //is salary user
  get isSalary() {
    return this.user && this.user.role === Role.Salary;
}

  logout() {
      this.authenticationService.logout();
  }
}
