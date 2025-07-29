import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { MatDialogModule } from '@angular/material/dialog';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { NgxPrintModule } from 'ngx-print';

import { BasicInfoComponent } from './employee/basic-info/basic-info.component';
import { PfComponent } from './employee/generate/pf.component';
import { PersonalInfoComponent } from './employee/personal-info/personal-info.component';
import { MonthlyReportComponent } from './employee/report/monthly-report.component';
import { FdComponent } from './employee/generate/fd.component';
import { AnnualReportComponent } from './employee/report/annual-report.component';
import { InterestComponent } from './employee/generate/interest.component';
import { ArrearComponent } from './employee/generate/arrear.component';
import { FeeReportComponent } from './fee-report/fee-report.component';

// used to create fake backend
//import { fakeBackendProvider } from './_helpers';

import { JwtInterceptor, ErrorInterceptor } from './_helpers';
import { HomeComponent } from './home';
import { AdminComponent } from './admin';
import { LoginComponent } from './login';
import { LeaveMasterComponent } from './employee/leave/leave-master.component';
import { GrantLeaveComponent } from './employee/leave/grant-leave.component';
import { AttachmentComponent } from './employee/leave/attachment.component';
import { SummaryAdjustmentComponent } from './summary/adjustment/summary-adjustment.component';

import { GetSummaryComponent } from './summary/get-summary/get-summary.component';
import { ShowLeaveComponent } from './employee/leave/show-leave.component';

import { HashLocationStrategy, LocationStrategy } from '@angular/common';

//import { DataTablesModule } from "angular-datatables";


@NgModule({
  declarations: [
    AppComponent,
    BasicInfoComponent,
    PfComponent,
    PersonalInfoComponent,
    MonthlyReportComponent,
    FdComponent,
    AnnualReportComponent,
    InterestComponent,
    ArrearComponent,
    FeeReportComponent,
    HomeComponent,
    AdminComponent,
    LoginComponent,
    LeaveMasterComponent,
    GrantLeaveComponent,
    AttachmentComponent,
    SummaryAdjustmentComponent,
    GetSummaryComponent,
    ShowLeaveComponent



  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule,
    BsDatepickerModule.forRoot(),
    ReactiveFormsModule,
    BrowserAnimationsModule,
    MatDialogModule,
    NgxPrintModule,
    CommonModule,
   //DataTablesModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
    { provide: LocationStrategy, useClass: HashLocationStrategy }

    // provider used to create fake backend
   // fakeBackendProvider
  ],
  bootstrap: [AppComponent]
})
export class AppModule { 

}
