import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { PersonalInfoComponent } from './employee/personal-info/personal-info.component';
import { PfComponent } from './employee/generate/pf.component';
import { BasicInfoComponent } from './employee/basic-info/basic-info.component';
import { MonthlyReportComponent } from './employee/report/monthly-report.component';
import { FdComponent } from './employee/generate/fd.component';//started on 16-12-2022
import { AnnualReportComponent } from './employee/report/annual-report.component'
import { InterestComponent } from './employee/generate/interest.component';
import { ArrearComponent } from './employee/generate/arrear.component';
import { FeeReportComponent } from './fee-report/fee-report.component';

import { HomeComponent } from './home';
import { AdminComponent } from './admin';
import { LoginComponent } from './login';
import { AuthGuard } from './_helpers';
import { Role } from './_models';
import { LeaveMasterComponent } from './employee/leave/leave-master.component';
import { GrantLeaveComponent } from './employee/leave/grant-leave.component';
import { AttachmentComponent } from './employee/leave/attachment.component';
import { ShowLeaveComponent } from './employee/leave/show-leave.component';
import { SummaryAdjustmentComponent } from './summary/adjustment/summary-adjustment.component';
import { GetSummaryComponent } from './summary/get-summary/get-summary.component';


const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [AuthGuard],
    data: { roles: [Role.Fee, Role.Admin] }
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'create-employee', component: PersonalInfoComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Salary, Role.Admin] }
  },
  {
    path: 'create-basic', component: BasicInfoComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Salary, Role.Admin] }
  },
  {
    path: 'create-basic/:id', component: BasicInfoComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Salary, Role.Admin] }
  },
  {
    path: 'create-ppf', component: PfComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Salary, Role.Admin] }
  },
  {
    path: 'create-fd', component: FdComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Salary, Role.Admin] }
  },
  {
    path: 'create-interest', component: InterestComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Salary, Role.Admin] }
  },
  {
    path: 'create-arrear', component: ArrearComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Salary, Role.Admin] }
  },
  {
    path: 'monthly-report', component: MonthlyReportComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Salary, Role.Admin] }
  },
  {
    path: 'create-fd/:empId/:empName', component: FdComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Salary, Role.Admin] }
  },
  {
    path: 'annual-report', component: AnnualReportComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Salary, Role.Admin] }
  },
  {
    path: 'fee-report', component: FeeReportComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Fee, Role.Admin] }
  },
  {
    path: 'leave-master', component: LeaveMasterComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Leave, Role.Admin] }
  },
  {
    path: 'grant-leave', component: GrantLeaveComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Leave, Role.Admin] }
  },
  {
    path: 'show-leave', component: ShowLeaveComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Leave, Role.Admin] }
  },
  {
    path: 'attachment/:empId/:empName', component: AttachmentComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Salary, Role.Admin] }
  },
  // summary adjustment
  {
    path: 'summary/adjustment', component: SummaryAdjustmentComponent,
    canActivate: [AuthGuard], data: { roles: [Role.Fee, Role.Admin] }
  },
  {
    path: 'summary/get-summary', component: GetSummaryComponent,
   canActivate: [AuthGuard], data: { roles: [Role.Fee, Role.Admin] }
  },
  { path: '**', redirectTo: '' }
  /*{path: '', redirectTo: '', pathMatch: 'full' },
  {path: '**', redirectTo: '', pathMatch: 'full' }//Page not found*/
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
