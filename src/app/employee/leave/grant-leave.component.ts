import { Component, OnInit } from '@angular/core';
import { NgForm,FormBuilder} from '@angular/forms';
import { LeaveService } from './leave.service';
import { EmployeeService } from '../employee.service';
import { Employee } from 'src/app/model/entity/employee';
import { LeaveTaken } from 'src/app/model/entity/leave-taken';
import { DatePipe } from '@angular/common';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-grant-leave',
  templateUrl: './grant-leave.component.html',
  styleUrls: ['./grant-leave.component.css']
})
export class GrantLeaveComponent implements OnInit {
  leaveCategory: number = 0;
  leaveCategories: any;
  employees: any;
  employeeLeavesAllocated: any;
  employeeLeavesTaken: any;
  employeeLeavesRemaining: any;
  empId: number = 0;
  leaveType: number = 0;
  leaveCount: number = 0;
  startDate: Date = new Date();
  endDate: Date = new Date();
  start: any;
  end: any;
  applicationDate: Date = new Date();//application date
  remarks: any;
  isGenerated: boolean = true;
  fileInputLabel?: string;
  fileUploadedMessage: string = '';
  leaveTypes = [{ id: 1, name: 'Casual Leave' }, { id: 2, name: 'Medical Leave' }, { id: 3, name: 'Earned/Privileged Leave' }, { id: 4, name: 'Compensatory Leave' }, { id: 5, name: 'Duty Leave' }, { id: 6, name: 'Maternity Leave' }, { id: 7, name: 'Station Leave' }];
  // fileUploadForm = this.formBuilder.group({
  //   uploadedImage: [''],
  // })
  constructor(private employeeService: EmployeeService, private leaveService: LeaveService,private formBuilder: FormBuilder) {
  }

  ngOnInit(): void {
    this.isGenerated = false;
    this.leaveService.getStaffCategory().subscribe((res) => {
      this.leaveCategories = res;
      this.isGenerated = true;
    })
    this.setCurrentDate();
   
  }
  refreshList(){
    this.getEmployeeLeaves('');
  }
  getEmployees(e: any): void {
    this.isGenerated = false;
    this.leaveService.getLeaveCategoryStaffList(this.leaveCategory).subscribe((res) => {
      this.employees = res;
    });
  }
  getEmployeeLeaves(e: any): void {
    this.isGenerated = false;
    this.leaveService.getEmployeeLeavesAllocated(this.empId).subscribe((res) => {
      this.employeeLeavesAllocated = res;
      this.employeeLeavesRemaining = res;
      this.leaveService.getEmployeeLeavesTaken(this.empId).subscribe((res) => {
        this.employeeLeavesTaken = res;
        this.isGenerated = true;
        //this.calculateLeave();
      });
    });
  }
  onSubmit(form: any): void {
    this.leaveService.postEmployeeLeave(form.value).subscribe((res) => {
     if(res!=undefined)
      {
        Swal.fire({
          title: 'Saved!',
          text: 'Record Saved Successfully',
          icon: 'success',
          confirmButtonText: 'Ok'
        })
       this.setCurrentDate();
       this.refreshList();
      }
      //form.leaveCategory.value=0;
    })
  }


  resetForm(){
    
  }
  calculateLeave() {
    console.log(this.employeeLeavesTaken)
    for (let i = 0; i < this.employeeLeavesTaken.length; i++) {
      var leaveType = parseInt(this.employeeLeavesTaken[i].id);
      switch (leaveType) {
        case 1: //Casual Leave
          this.employeeLeavesRemaining[0].casual = parseInt(this.employeeLeavesRemaining[0].casual) - 1;
          break;
        case 2: //Medical Leave
          this.employeeLeavesRemaining[0].medical = parseInt(this.employeeLeavesRemaining[0].medical) - 1;
          break;
          case 3: //Earned Leave
          this.employeeLeavesRemaining[0].earned = parseInt(this.employeeLeavesRemaining[0].earned) - 1;
          break;
        default:
          console.log('default');
      }
    }
  }
  setCurrentDate(){
    const datepipe: DatePipe = new DatePipe('en-US');
    this.start = datepipe.transform(new Date(), 'yyyy-MM-dd');
    this.end = datepipe.transform(new Date(), 'yyyy-MM-dd');
    this.startDate = this.start;
    this.endDate = this.end;
    this.applicationDate = this.end;
  }
}
