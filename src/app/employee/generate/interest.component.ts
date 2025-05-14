import { Component, OnInit } from '@angular/core'
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgForm } from '@angular/forms';
import { EmployeeService } from '../employee.service';
import { ReportService } from '../report.service';
import { EmployeePF } from 'src/app/model/view/employee-pf';
import { DatePipe } from '@angular/common';
import { NgxPrintModule } from 'ngx-print';
import { Event, Router, NavigationStart, NavigationEnd, RouterEvent } from '@angular/router';
import { environment } from 'src/environments/environment';
import { InterestService } from '../interest.service';
import Swal from 'sweetalert2';
import { Interest } from 'src/app/model/entity/interest';
import { StaffCategoryService } from 'src/app/shared/staff-category.service';
@Component({
  selector: 'app-interest',
  templateUrl: './interest.component.html',
  styleUrls: ['./interest.component.css']
})
export class InterestComponent implements OnInit {
  id:number;
  month: Date;
  showLoadingIndicator: boolean = false;
  reportType:string='0';
  empName: string = '';
  isGenerated: boolean = false;
  empId: number = 0;
  employees: any;
  interests:any;
  selectedInterest:any;
  amount: number;
  button:string='';
  recordFound:number=-1;
  monthPickerConfig?: Partial<BsDatepickerConfig>;
  staffCategories: { value: number, label: string }[] = [];
  constructor(private employeeService: EmployeeService, private reportService: ReportService, private interestService: InterestService, private _router: Router,private staffCategoryService:StaffCategoryService) {
    var dt = new Date();
    this.monthPickerConfig={
      containerClass: 'theme-dark-blue',
      minMode: 'month',
      adaptivePosition: true,
      dateInputFormat: 'MMMM YYYY',
    }
    this.month = new Date();
    this.amount=0;
    this.id=0;
  }
  ngOnInit(): void {
    this.isGenerated = false;
    this.staffCategoryService.getStaffCategories().subscribe(categories => {
      this.staffCategories = categories;
    })
    /*this.employeeService.getEmployeeList().subscribe((res) => {
      //this.reportService.empPF = res as EmployeePF[];
      
      // if (res.length == 0)
      //  this.isGenerated=false;
      this.employees = res;
    });*/
    //this.loaderUrl=environment.loaderUrl;
   // this.showLoadingIndicator=false;
    //this.refreshList();
    this.button=" Save " ;
  }
  refreshList() {
    this.button=" Save " ;
    this.id=0;
    this.showLoadingIndicator=true;
    this.isGenerated = false;
    this.amount=0;
    this.month = new Date();
    this.interestService.getInterestByEmpId(this.empId).subscribe((res=>{
      this.interests=res;
      if(res.length>0){
        this.isGenerated=true;
        this.recordFound=res.length;
      }
      else{
        this.isGenerated=false;
        this.recordFound=0;
      }
    }))
  }
  getEmployees(e:any):void{
    this.employeeService.reportType=this.reportType;
    this.employeeService.getEmployeeListWithReportType().subscribe((res) => {
    this.employees = res;
    
   });
  }
  getReport(): void {
    this.showLoadingIndicator = true;
    this.refreshList();
    this.isGenerated = true;
   
  }
  onSubmit(form: NgForm): void {
    //console.log('form submitted');
    if (this.id == 0 || this.id == null) {
      this.interestService.postInterest(form.value).subscribe((res) => {
        Swal.fire({
          title: 'Saved!',
          text: 'Record Saved Successfully ',
          icon: 'success',
          confirmButtonText: 'Ok'
        })
        this.refreshList();
        //form.reset();
        this.amount=0;
      });
    }
    else {
      this.interestService.update(this.id,form.value).subscribe((res) => {
        Swal.fire({
          title: 'Saved!',
          text: 'Record Updated Successfully ',
          icon: 'success',
          confirmButtonText: 'Ok'
        })
        this.refreshList();
        //form.reset();
        this.amount=0;
      });
    }
  }
  edit(interest:any){
    this.selectedInterest=interest;
    this.id=interest.id;
    this.empId=interest.empId;
    this.amount=interest.amount;
    this.month=new Date(interest.month);
    this.button=" Update " ;
    
  }
  delete(_id:string){
      if(confirm('Are you sure to delete this record?')==true){
        this.interestService.delete(_id).subscribe((res)=>{
         // this.resetForm(form);
          this.refreshList();
         // alert('record deleted successfully'); 
        });
      }
    }

}
