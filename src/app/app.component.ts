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
  user: User|null;
  isAdmin: boolean = false;
  isSalary: boolean = false;
  isFee:boolean=false;
  constructor(private authenticationService: AuthenticationService) {
    this.user = null; 
      this.authenticationService.user.subscribe(x => this.user = x);
  }
  ngOnInit() {
    this.isAdmin = this.authenticationService.isAdmin();
    this.isSalary = this.authenticationService.isSalary();
    this.isFee=this.authenticationService.isFee();
    console.log('admin ',this.isAdmin,'salary ',this.isSalary,' fee ',this.isFee);
  }
 /* get isAdmin() {
    console.log('is admin ',this.user);
      return this.user && this.user.role === Role.Admin;
  }
  //is salary user
  get isSalary() {
    return this.user && this.user.role === Role.Salary;
}
get isFee() {
  return this.user && this.user.role === Role.Fee;
}*/
  logout() {
      this.authenticationService.logout();
  }
}
