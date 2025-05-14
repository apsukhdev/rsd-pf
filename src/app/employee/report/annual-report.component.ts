import { Component, OnInit } from '@angular/core'
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgForm } from '@angular/forms';
import { EmployeeService } from '../employee.service';
import { ReportService } from '../report.service';
import { InterestService } from '../interest.service';
import { EmployeePF } from 'src/app/model/view/employee-pf';
import { DatePipe } from '@angular/common';
import { NgxPrintModule } from 'ngx-print';
import { Event, Router, NavigationStart, NavigationEnd, RouterEvent } from '@angular/router';
import { environment } from 'src/environments/environment';
import { FdService } from '../fd.service';
import { ArrearService } from '../arrear.service';
import { StaffCategoryService } from 'src/app/shared/staff-category.service';
@Component({
  selector: 'app-annually',
  templateUrl: './annual-report.component.html',
  styleUrls: ['./annual-report.component.css']
})
export class AnnualReportComponent implements OnInit {
  pfStartMonth: Date;
  pfEndMonth: Date;
  showLoadingIndicator: boolean = false;
  recordFound: number = -1;
  loaderUrl: string = '';
  reportType:string='0';
  empName: string = '';
  isGenerated: boolean = false;
  isAnnualReport:boolean=false;
  isAnnualReportConsolidated:boolean=false;
  empId: number = 0;
  employees: any;
  empPF: any;
  empFD: any;
  interest:any;
  arrears:any;
  fdAmount: number;
  fdInterest: number;
  totalPF: number;
  totalFPS:number;
  totalGrand:number;
  totalEmployeeShare:number;
  totalEmployerShare:number;
  pfTotalConsolidated:number;
  pfEPSTotalConsolidated:number;
  fpsTotalConsolidated:number;
  totalInterest:number;
  totalArrear:number;
  totalBasicPay:number;
  monthPickerConfig?: Partial<BsDatepickerConfig>;
  staffCategories: { value: number, label: string }[] = [];
  constructor(private employeeService: EmployeeService, private reportService: ReportService, private fdService: FdService, private interestService:InterestService,private arrearService:ArrearService, private _router: Router,private staffCategoryService: StaffCategoryService) {
    var dt = new Date();
    this.monthPickerConfig={
      containerClass: 'theme-dark-blue',
      minMode: 'month',
      adaptivePosition: true,
      dateInputFormat: 'MMMM YYYY',
    }
   
    this.pfStartMonth = new Date();
    this.pfEndMonth = new Date();
    this.totalPF=0;
    this.totalFPS=0;
    this.fdAmount=0;
    this.fdInterest=0;
    this.totalGrand=0;
    this.totalEmployeeShare=0;
    this.totalEmployerShare=0;
    this.pfTotalConsolidated=0;
    this.pfEPSTotalConsolidated=0;
    this.fpsTotalConsolidated=0;
    this.totalInterest=0;
    this.totalArrear=0;
    this.totalBasicPay=0;
  }
  ngOnInit(): void {
    this.isGenerated = false;
   /* this.employeeService.getEmployeeList().subscribe((res) => {
      //this.reportService.empPF = res as EmployeePF[];
      this.recordFound = res.length;
      
      // if (res.length == 0)
      //  this.isGenerated=false;
      this.employees = res;
    });*/
    this.staffCategoryService.getStaffCategories().subscribe(categories => {
      this.staffCategories = categories;
    })
    this.loaderUrl=environment.loaderUrl;
    this.showLoadingIndicator=false;
  }
  refreshList() {
    this.showLoadingIndicator=true;
    this.isGenerated = false;
    const datepipe: DatePipe = new DatePipe('en-US');

    var date1 = new Date(this.pfStartMonth);
    var date2 = new Date(this.pfEndMonth);
    var firstDay = new Date(date1.getFullYear(), date1.getMonth(), 1);
    var lastDay = new Date(date2.getFullYear(), date2.getMonth() + 1, 0);
    const startMonth = datepipe.transform(firstDay,'yyyy-MM-dd');
    const endMonth = datepipe.transform(lastDay,'yyyy-MM-dd')
    this.interestService.startMonth = startMonth == null ? '' : startMonth;
    this.interestService.endMonth = endMonth == null ? '' : endMonth;
    this.interestService.getInterestByEmpIdDate(this.empId).subscribe((res)=>{
      this.interest=res;
     // console.log('interest ',this.interest);
      this.getTotalInterest();
    })

    this.arrearService.startMonth = startMonth == null ? '' : startMonth;
    this.arrearService.endMonth = endMonth == null ? '' : endMonth;
    this.arrearService.getArrearByEmpIdDate(this.empId).subscribe((res=>{
      this.arrears=res;
     //console.log('arrears ',this.arrears);
    }))

    this.reportService.startMonth = startMonth == null ? '' : startMonth;
    this.reportService.endMonth = endMonth == null ? '' : endMonth;
    this.reportService.empId=this.empId;
    this.reportService.getAnnualReport().subscribe((res) => {
      this.recordFound = res.length;
      if (res.length == 0){
        this.isGenerated=false;
        this.showLoadingIndicator=false;
      }
      else {
        this.isGenerated = true;
        this.empPF = res;
        console.log(this.empPF);
        this.empName = res[0].empName;
        this.getTotalPF();
        this.getTotalPFConsolidated();
        this.getTotalEmployeeShare();
        this.getTotalEmployerShare();
        this.getTotalFPS();
        this.getTotalGrand();
        this.getTotalArrear();
        this.getTotalBasicPay();
        
        this.showLoadingIndicator=false;
      }
    });
    // this.fdService.getEmployeeFDs(this.empId).subscribe((res)=>{
    //   this.empFD=res;
    //   console.log(this.empFD)
    //   this.calculateFDDetail();
    // })
    
  }
  getReport(): void {
    this.showLoadingIndicator = true;
    this.refreshList();
    this.isGenerated = true;
    this.isAnnualReport=true;
    this.isAnnualReportConsolidated=false;
    
  }
  getReportConsolidated(): void {
    this.showLoadingIndicator = true;
    this.refreshListConsolidated();
    this.isGenerated = true;
    this.isAnnualReport=false;
    this.isAnnualReportConsolidated=true;
  }
  refreshListConsolidated() {
    this.showLoadingIndicator=true;
    this.isGenerated = false;
    const datepipe: DatePipe = new DatePipe('en-US');
    
    var date1 = new Date(this.pfStartMonth);
    var date2 = new Date(this.pfEndMonth);
    var firstDay = new Date(date1.getFullYear(), date1.getMonth(), 1);
    var lastDay = new Date(date2.getFullYear(), date2.getMonth() + 1, 0);
    const startMonth = datepipe.transform(firstDay,'yyyy-MM-dd');
    const endMonth = datepipe.transform(lastDay,'yyyy-MM-dd')
    this.reportService.startMonth = startMonth == null ? '' : startMonth;
    this.reportService.endMonth = endMonth == null ? '' : endMonth;
    this.reportService.reportType = this.reportType;
    
    this.interestService.startMonth = startMonth == null ? '' : startMonth;
    this.interestService.endMonth = endMonth == null ? '' : endMonth;
   
    this.reportService.getAnnualReportConsolidated().subscribe((res) => {
      this.recordFound = res.length;
      console.log(res);
      if (res.length == 0){
        this.isGenerated=false;
        this.showLoadingIndicator=false;
      }
      else {
        this.isGenerated = true;
        this.empPF = res;
        this.empName = res[0].empName;
        this.getPFEPS();
        this.getTotalEmployerShareConsolidated()
        this.getTotalEmployeeShareConsolidated()
        this.getPFTotalConsolidated()
        this.getFPSTotalConsolidated();
        this.getTotalInterestConsolidated();
        this.getTotalArrearConsolidated();
        this.getTotalBasicPayConsolidated();
        this.showLoadingIndicator=false;
      }
    });
    // this.fdService.getEmployeeFDs(this.empId).subscribe((res)=>{
    //   this.empFD=res;
    //   console.log(this.empFD)
    //   this.calculateFDDetail();
    // })
    
  }
  getTotalPF(): void {
    this.totalPF=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalPF += this.empPF[i].totalPF;
    }
  }
  getTotalFPS(): void {
    this.totalFPS=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalFPS += parseInt(this.empPF[i].eps);
    }
  }
  getTotalGrand(): void {
    this.totalGrand=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalGrand += parseInt(this.empPF[i].totalPF)+parseInt(this.empPF[i].eps);
    }
  }
  getTotalEmployeeShare(): void {
    this.totalEmployeeShare=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalEmployeeShare += parseInt(this.empPF[i].employeeShare);
    }
  }
  getTotalEmployerShare(): void {
    this.totalEmployerShare=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalEmployerShare += parseInt(this.empPF[i].employerShare);
      
    }
  }
  getTotalPFConsolidated(): void {
    this.totalPF=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalPF += parseInt(this.empPF[i].totalPF);//+parseInt(this.empPF[i].eps);
    }
  }
  getGrandTotalConsolidated(){
    return this.pfTotalConsolidated+this.pfEPSTotalConsolidated;
  }
  calculateFDDetail(): void {
    for (let key in this.empFD) {
      console.log(key + '  -  ' + this.empFD[key].startDate);
    }
  }
  getEmployees(e:any):void{

    console.log(e.target.value);
    this.employeeService.reportType=this.reportType;
    this.employeeService.getEmployeeListWithReportType().subscribe((res) => {
    this.employees = res;
   });
  }
  //consolidated total
  getTotalEmployerShareConsolidated(): void {
    this.totalEmployerShare=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalEmployerShare += parseInt(this.empPF[i].employerShareTotal);
      
    }
  }
  getTotalEmployeeShareConsolidated(): void {
    this.totalEmployeeShare=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalEmployeeShare += parseInt(this.empPF[i].employeeShareTotal);
      
    }
  }
  getPFTotalConsolidated(): void {
    this.pfTotalConsolidated=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.pfTotalConsolidated += parseInt(this.empPF[i].pfTotal);
      
    }
  }
  getFPSTotalConsolidated(): void {
    this.fpsTotalConsolidated=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.fpsTotalConsolidated += parseInt(this.empPF[i].pfEPS);
    }
  }
  getPFEPS(): void {
    this.pfEPSTotalConsolidated=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.pfEPSTotalConsolidated += parseInt(this.empPF[i].pfEPS);
      
    }
  }
  getTotalInterest(): void {
    this.totalInterest=0;
    if(this.interest!==undefined)
    for (var i = 0; i < this.interest.length; i++) {
      this.totalInterest += parseInt(this.interest[i].amount);
    }
  }
  getTotalInterestConsolidated(): void {
    this.totalInterest=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalInterest += parseInt(this.empPF[i].interest);
    }
  }
  getTotalArrear(): void {
    this.totalArrear=0;
    if(this.arrears!==undefined)
    for (var i = 0; i < this.arrears.length; i++) {
      this.totalArrear += parseInt(this.arrears[i].amount);
    }
  }
  getTotalArrearConsolidated(): void {
    this.totalArrear=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalArrear += parseInt(this.empPF[i].arrear);
      
    }
  }
  getTotalBasicPay(): void {
    this.totalBasicPay=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalBasicPay += parseInt(this.empPF[i].basicPay);
      
    }
  }
  getTotalBasicPayConsolidated(): void {
    this.totalBasicPay=0;
    for (var i = 0; i < this.empPF.length; i++) {
      this.totalBasicPay += parseInt(this.empPF[i].basicPayTotal);
      
    }
  }
}
