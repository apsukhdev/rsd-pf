import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { NgForm, FormBuilder } from '@angular/forms';
import { LeaveService } from './leave.service';
import { EmployeeService } from '../employee.service';
import { Employee } from 'src/app/model/entity/employee';
//import { LeaveTaken } from 'src/app/model/entity/leave-taken';
import { DatePipe } from '@angular/common';
import Swal from 'sweetalert2';
import { AttachmentComponent } from './attachment.component';
import { MatDialog } from '@angular/material/dialog';
@Component({
  selector: 'app-grant-leave',
  templateUrl: './grant-leave.component.html',
  styleUrls: ['./grant-leave.component.css']
})
export class GrantLeaveComponent implements OnInit {
   id: number = -1;
  @ViewChild('dialogRef')
   dialogRef!: TemplateRef<any>;
  leaveCategory: number = -1;
  leaveCategories: any;
  employees: any;
  employeeLeavesAllocated: any;
  employeeLeavesTaken: any;
  employeeLeavesRemaining: any;
  employeeLeavesBalance:any;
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
  button: string = 'Save'
  leaveTypes = [{ id: 1, name: 'Casual Leave' }, { id: 2, name: 'Medical Leave' }, { id: 3, name: 'Earned/Privileged Leave' }, { id: 4, name: 'Compensatory Leave' }, { id: 5, name: 'Duty Leave' }, { id: 6, name: 'Maternity Leave' }, { id: 7, name: 'Station Leave' }];
  // fileUploadForm = this.formBuilder.group({
  //   uploadedImage: [''],
  // })
  constructor(private employeeService: EmployeeService, private leaveService: LeaveService, private formBuilder: FormBuilder, public dialog: MatDialog) {
  }

  ngOnInit(): void {
    this.isGenerated = false;
    this.leaveService.getStaffCategory().subscribe((res) => {
      this.leaveCategories = res;
      this.isGenerated = true;
    })
    this.setCurrentDate();
    this.id=-1;

  }
  refreshList() {
    this.getEmployeeLeaves('');
    // this.empId = -1;
    this.leaveType = -1;
    this.leaveCount = 1;
    this.selectedImageFileName = '';
    this.remarks = '';
    //this.empId=-1;
    this.button = "Save";
    this.id = -1;
  }
  getEmployees(e: any): void {
    this.id=-1;
    this.isGenerated = false;
    this.employeeLeavesAllocated = null;
    this.leaveService.getLeaveCategoryStaffList(this.leaveCategory).subscribe((res) => {
      this.employees = res;
    });
  }
  getEmployeeLeaves(e: any): void {
    this.isGenerated = false;
    // console.log(e);
    const selectElement = e.target as HTMLSelectElement;
    var selectedText = "";
    if (selectElement != undefined)
      selectedText = selectElement.options[selectElement.selectedIndex].text.substring(2);
    //console.log('Selected Employee:', selectedText);
    this.selectedEmployeeName = selectedText;
    this.leaveService.getEmployeeLeavesAllocated(this.empId).subscribe((res) => {
      this.employeeLeavesAllocated = res;
      this.employeeLeavesRemaining = res;
      this.leaveService.getEmployeeLeavesTaken(this.empId).subscribe((res) => {
        this.employeeLeavesTaken = res;
        this.isGenerated = true;
        this.calculateLeave();
      });
    });
  }
  onSubmit(form: any): void {
    console.log('id : ',this.id);
    if (this.empId === -1) {
      form.controls['empId'].setErrors({ 'required': true });
      return;
    }
    if (this.leaveType === -1) {
      form.controls['leaveType'].setErrors({ 'required': true });
      return;
    }
    const formValues = { ...form.value, attachment: this.selectedImageFileName }
    if (this.id === -1) {
      this.leaveService.postEmployeeLeave(formValues).subscribe((res) => {
       // console.log(res)
        if (res != undefined) {
          Swal.fire({
            title: 'Saved!',
            text: 'Record Saved Successfully',
            icon: 'success',
            confirmButtonText: 'Ok'
          })
          this.setCurrentDate();
          this.refreshList();
        }
      });
    }
    else {
      this.leaveService.putEmployeeLeave(formValues, this.id).subscribe((res) => {
        //console.log(res)
        if (res != undefined) {
          Swal.fire({
            title: 'Updated!',
            text: 'Record Updated Successfully',
            icon: 'success',
            confirmButtonText: 'Ok'
          })
          this.setCurrentDate();
          this.refreshList();
        }
        //form.leaveCategory.value=0;
      })
    }
  }

  resetForm() {

  }
  calculateLeave() {
  // Deep copy to keep original allocated values intact
  this.employeeLeavesBalance = JSON.parse(JSON.stringify(this.employeeLeavesAllocated));

  for (let i = 0; i < this.employeeLeavesTaken.length; i++) {
    const leave = this.employeeLeavesTaken[i];
    const leaveType = parseInt(leave.leaveTypeId || leave.leaveType);
    const start = new Date(leave.startDate);
    const end = new Date(leave.endDate);
    const diffInMs = end.getTime() - start.getTime();
    const leaveCount = diffInMs / (1000 * 60 * 60 * 24) + 1;

    switch (leaveType) {
      case 1: // Casual Leave
        this.employeeLeavesBalance[0].casual -= leaveCount;
        break;
      case 2: // Medical Leave
        this.employeeLeavesBalance[0].medical -= leaveCount;
        break;
      case 3: // Earned Leave
        this.employeeLeavesBalance[0].earned -= leaveCount;
        break;
      default:
        console.warn('Unknown leave type:', leaveType);
    }
  }
}

  setCurrentDate() {
    const datepipe: DatePipe = new DatePipe('en-US');
    this.start = datepipe.transform(new Date(), 'yyyy-MM-dd');
    this.end = datepipe.transform(new Date(), 'yyyy-MM-dd');
    this.startDate = this.start;
    this.endDate = this.end;
    this.applicationDate = this.end;
  }
  openAttachmentDialog() {
    //console.log(this.empId);
    if (this.empId === -1) {
      alert("Please select employee name");
    }
    if (this.empId != -1) {

      const myBasicDialog = this.dialog.open(AttachmentComponent, {
        data: { empId: this.empId, empName: this.selectedEmployeeName },
        height: '100%',
        width: '40%',
        autoFocus: false,
        // disableClose: true
        panelClass: ['w-11/12', 'md:w-7/12', 'xl:w-5/12', '2xl:w-3/12'],
        position: {
          top: '50vh',
          right: '.2vw'
        },


      });
      //console.log(myCompDialog);
      myBasicDialog.afterClosed().subscribe((res) => {
        if (res && res.data) {
          console.log('Dialog closed with data:', res.data);

          this.empId = res.data.empId;
          this.selectedEmployeeName = res.data.empName;
          this.fileUploadedMessage = res.data.uploadStatus;
          this.selectedImageFileName = res.data.uploadedFileName;
        }
      });
      myBasicDialog.afterOpened().subscribe((res) => {
        // Data back from dialog
        //console.log('after opened res : ',{ res });
        scroll: top;

      });
    }
  }
  edit(leave: any): void {
    //this.empId = leave.empId;
    this.id = leave.id;
    this.leaveType = leave.leaveTypeId || leave.leaveType; // adjust based on your API
    console.log(leave.startDate.substring(0, 10));

    this.startDate = leave.startDate.substring(0, 10);
    this.endDate = leave.endDate.substring(0, 10);
    this.applicationDate = leave.applicationDate.substring(0, 10);
    this.leaveCount = leave.leaveCount;
    this.remarks = leave.remarks;
    this.selectedImageFileName = leave.attachment;
    this.button = 'Update';

    // Optional: scroll to top/form
    setTimeout(() => {
      const formElement = document.querySelector("form");
      if (formElement) formElement.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }
  
}
