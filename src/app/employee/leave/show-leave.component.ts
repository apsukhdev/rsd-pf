import { Component, OnInit } from '@angular/core';
import { EmployeeService } from '../employee.service';
import { LeaveService } from './leave.service';
import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-show-leave',
  templateUrl: './show-leave.component.html',
  styleUrls: ['./show-leave.component.css']
})
export class ShowLeaveComponent implements OnInit {

  leaveCategory: number = -1;
  leaveCategories: any;
  employees: any;
  employeeLeavesAllocated: any;
  employeeLeavesTaken: any;
  employeeLeavesRemaining: any;
  selectedEmployeeName: string = '';
  selectedImageFileName: string = '';
  empId: number = -1;
  leaveType: number = -1;
  leaveCount: number = 1;
  startDate: Date = new Date();
  endDate: Date = new Date();
  start: any;
  end: any;
  applicationDate: Date = new Date();//application date
  remarks: any;
  isGenerated: boolean = true;
  fileInputLabel?: string;
  fileUploadedMessage: string = '';
  attachmentURL:string=environment.apiUrl;
   constructor(private employeeService: EmployeeService, private leaveService: LeaveService, private formBuilder: FormBuilder, public dialog: MatDialog) {
   }

  ngOnInit(): void {
    this.leaveService.getStaffCategory().subscribe((res) => {
      this.leaveCategories = res;
      this.isGenerated = true;
    })
  }
 getEmployees(e: any): void {
    this.isGenerated = false;
    this.employeeLeavesAllocated=null;
    this.leaveService.getLeaveCategoryStaffList(this.leaveCategory).subscribe((res) => {
      this.employees = res;
    });
  }
 getEmployeeLeaves(e: any): void {
  this.isGenerated = false;
  const selectElement = e.target as HTMLSelectElement;
  let selectedText = "";
  if (selectElement != undefined)
    selectedText = selectElement.options[selectElement.selectedIndex].text.substring(2);

  this.selectedEmployeeName = selectedText;

  this.leaveService.getEmployeeLeavesAllocated(this.empId).subscribe((res) => {
    this.employeeLeavesAllocated = res;
    this.employeeLeavesRemaining = res;

    this.leaveService.getEmployeeLeavesTaken(this.empId).subscribe((res) => {
      // Add duration for each leave
       if (Array.isArray(res)) {
      this.employeeLeavesTaken = res.map((lt: any) => {
        const start = new Date(lt.startDate);
        const end = new Date(lt.endDate);
        const diffInMs = end.getTime() - start.getTime();
        const days = diffInMs / (1000 * 60 * 60 * 24) + 1;
        return { ...lt, durationDays: days };
        
      });
    }

      this.isGenerated = true;
      this.calculateLeave();
    });
  });
}


  calculateLeave(): void {
  if (this.startDate && this.endDate) {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);

    // Ensure start date is not after end date
    if (end >= start) {
      const diffInMs = end.getTime() - start.getTime();
      this.leaveCount = diffInMs / (1000 * 60 * 60 * 24) + 1;
    } else {
      this.leaveCount = 0;
    }
  }
}
}
