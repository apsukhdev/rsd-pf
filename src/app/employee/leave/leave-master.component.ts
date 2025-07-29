import { Component, OnInit, EventEmitter, Input, Output } from '@angular/core';
import { NgForm } from '@angular/forms';
import { LeaveService } from './leave.service';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DatePipe } from '@angular/common';
import { Leave } from '../../model/entity/leave';
import Swal from 'sweetalert2';
import { environment } from 'src/environments/environment';
//import { MatSelectSearchVersion } from 'ngx-mat-select-search';

@Component({
  selector: 'app-leave-master',
  templateUrl: './leave-master.component.html',
  styleUrls: ['./leave-master.component.css']
})
export class LeaveMasterComponent implements OnInit {
  empId: number = 0;
  staffCategory: any;
  employees: any;
  leaves: Leave[] = [];
  employeeType: number = -1;
  startDate: Date = new Date();
  endDate: Date = new Date();
  start: any;
  end: any;
  isSaved: boolean = false;
  isTable: boolean = false;
  isLoader: boolean = false;
  loaderURL: string = '';
  monthPickerConfig?: Partial<BsDatepickerConfig>;
  constructor(private leaveService: LeaveService) {
    this.startDate = new Date();
  }

  ngOnInit(): void {
    this.setDateInterval();
    this.leaveService.getStaffCategory().subscribe((res: any) => {
      this.staffCategory = res;
    })
    this.isSaved = true;
    this.loaderURL = this.loaderURL = environment.loaderUrl;


  }
  getEmployees(): void {
    this.leaveService.getLeaveStatus(this.employeeType, this.startDate).then(data => {

      if (data === false) {

        this.isTable = false;
        //this.recordFound=0;
        this.isLoader = true;
        this.leaveService.getLeaveCategoryStaffList(this.employeeType).subscribe((res) => {
          this.employees = res;
          if (res.length > 0) {
            this.isTable = true;
            this.isLoader = false;
            let currentYear = new Date().getFullYear();
            this.leaves.splice(0, this.leaves.length); //emptying objected

            for (let i = 0; i < this.employees.length; i++) {
              let currentDate = new Date();
              let doj = new Date(this.employees[i].doj);
              // Calculate year difference first
              let serviceYear = currentDate.getFullYear() - doj.getFullYear();
              // Check if anniversary has not occurred yet this year
              let hasAnniversaryPassed = (
                currentDate.getMonth() > doj.getMonth() ||
                (currentDate.getMonth() === doj.getMonth() && currentDate.getDate() >= doj.getDate())
              );

              if (!hasAnniversaryPassed) {
                serviceYear -= 1; // Anniversary hasn't passed yet, so subtract 1 year
              }

              // Determine leave
              //employee type - employee leave category type 
              // Grant in aid
              if (this.employeeType == 1) {
                if (this.employees[i].gender === 'Female') {
                  this.employees[i].casual = '20';
                  this.employees[i].medical = '10';
                  this.employees[i].earned = '8';
                }
                else {
                  if (serviceYear >= 15)
                    this.employees[i].casual = '20';
                  else if (serviceYear >= 10)
                    this.employees[i].casual = '15';
                  else
                    this.employees[i].casual = '10';
                  this.employees[i].medical = '10';
                  this.employees[i].earned = '8';
                }
              } else  //Managament Teaching
                if (this.employeeType == 2) {
                  if (this.employees[i].gender === 'Female') {
                    this.employees[i].casual = '20';
                    this.employees[i].medical = '10';
                    this.employees[i].earned = '8';
                  }
                  else {
                    if (serviceYear >= 15)
                      this.employees[i].casual = '20';
                    else if (serviceYear >= 10)
                      this.employees[i].casual = '15';
                    else
                      this.employees[i].casual = '10';
                    this.employees[i].medical = '10';
                    this.employees[i].earned = '8';
                  }
                } else
                  //DPI Office
                  if (this.employeeType == 3) {
                    if (this.employees[i].gender === 'Female') {
                      this.employees[i].casual = '20';
                      this.employees[i].medical = '10';
                      this.employees[i].earned = '30';
                    }
                    else {
                      if (serviceYear >= 15)
                        this.employees[i].casual = '20';
                      else if (serviceYear >= 10)
                        this.employees[i].casual = '15';
                      else
                        this.employees[i].casual = '10';
                      this.employees[i].medical = '10';
                      this.employees[i].earned = '30';
                    }
                  } else  //DPI Lab Staff
                    if (this.employeeType == 4) {
                      if (this.employees[i].gender === 'Female') {
                        this.employees[i].casual = '20';
                        this.employees[i].medical = '10';
                        this.employees[i].earned = '8';
                      }
                      else {
                        if (serviceYear >= 15)
                          this.employees[i].casual = '20';
                        else if (serviceYear >= 10)
                          this.employees[i].casual = '15';
                        else
                          this.employees[i].casual = '10';
                        this.employees[i].medical = '10';
                        this.employees[i].earned = '8';
                      }
                    } else
                      //Adhoc Teaching
                      if (this.employeeType == 5) {
                         if (serviceYear >= 15)
                            this.employees[i].casual = '15';
                          else if (serviceYear >= 10)
                            this.employees[i].casual = '15';
                          else
                            this.employees[i].casual = '10';

                          this.employees[i].medical = '0';
                          this.employees[i].earned = '0';
                        //}
                      } else  //Adhoc Office
                        if (this.employeeType == 6) {
                          if (this.employees[i].gender === 'Female') {
                            this.employees[i].casual = '10';
                            this.employees[i].medical = '0';
                            this.employees[i].earned = '0';
                          }
                          else {
                            this.employees[i].casual = '10';
                            this.employees[i].medical = '0';
                            this.employees[i].earned = '0';
                          }
                        }
              this.leaves.push({
                empId: this.employees[i].id,
                casual: this.employees[i].casual,
                medical: this.employees[i].medical,
                earned: this.employees[i].earned,
                remarks: '',
                startDate: new Date(this.startDate),
                endDate: new Date(this.endDate),
                leaveCategory: this.employeeType,
              });
            }
          }
        });
        this.isSaved = false;
      }
      else {
        Swal.fire({
          icon: 'warning',
          title: 'Already Saved',
          text: 'Record already exists for the selected leave category and date.',
          confirmButtonColor: '#3085d6'
        });
      }
    });
  }

  onBlurCasual(event: any, index: number) {
    this.leaves[index].casual = parseInt(event.target.value);
    //this.updateLeave(index);
  }
  onBlurMedical(event: any, index: number) {
    this.leaves[index].medical = parseInt(event.target.value);
    //this.updateLeave(index);
  }
  onBlurEarned(event: any, index: number) {
    this.leaves[index].earned = parseInt(event.target.value);
    //this.updateLeave(index);
  }
  onBlurRemarks(event: any, index: number) {
    this.leaves[index].remarks = event.target.value;
    //this.updateLeave(index);
  }
  setDateInterval() {
    const datepipe: DatePipe = new DatePipe('en-US');
    var currentDate = new Date();
    this.start = datepipe.transform(currentDate.getFullYear() + "-" + (currentDate.getMonth() + 1) + "-" + 1, 'yyyy-MM-dd');
    this.startDate = this.start;

    // Set endDate to 12 months after the last day of the current month
    this.end = datepipe.transform((currentDate.getFullYear() + 1) + "-" + (currentDate.getMonth() + 1) + "-" + 0, 'yyyy-MM-dd');
    this.endDate = this.end;
  }
  setLeavePeriod(e: any) {
    this.isTable = false;
    this.isSaved = true;
    console.log('Selected employeeType:', this.employeeType);
    if (this.employeeType == 3 || this.employeeType == 6) {
      var currentDate = new Date();
      const datepipe: DatePipe = new DatePipe('en-US');
      this.start = datepipe.transform(currentDate.getFullYear() + "-" + (1) + "-" + 1, 'yyyy-MM-dd');
      this.startDate = this.start;

      // Set endDate to 12 months after the last day of the current month
      this.end = datepipe.transform((currentDate.getFullYear() + 1) + "-" + (12) + "-" + 31, 'yyyy-MM-dd');
      this.endDate = this.end;
    }
    else {
      {
        var currentDate = new Date();
        const datepipe: DatePipe = new DatePipe('en-US');
        this.start = datepipe.transform(currentDate.getFullYear() + "-" + (7) + "-" + 1, 'yyyy-MM-dd');
        this.startDate = this.start;

        // Set endDate to 12 months after the last day of the current month
        this.end = datepipe.transform((currentDate.getFullYear() + 1) + "-" + (6) + "-" + 30, 'yyyy-MM-dd');
        this.endDate = this.end;
      }
    }

  }
  setEndDate(): void {
    console.log('called');
    const datepipe: DatePipe = new DatePipe('en-US');
    var currentDate = new Date(this.startDate);
    // Set endDate to 12 months after the last day of the current month
    this.end = datepipe.transform((currentDate.getFullYear() + 1) + "-" + (currentDate.getMonth() + 1) + "-" + 0, 'yyyy-MM-dd');
    this.endDate = this.end;
  }
  onSubmit(form: NgForm) {

    this.leaveService.postLeave(this.leaves).subscribe((res) => {
      // console.log(res);
      Swal.fire({
        title: 'Saved!',
        text: 'Record Saved Successfully ',
        icon: 'success',
        confirmButtonText: 'Ok'
      });
      this.isSaved = true;
    });
  }

}
