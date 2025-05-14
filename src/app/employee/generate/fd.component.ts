import { Component, Inject, OnInit, Optional } from '@angular/core';
import Swal from 'sweetalert2';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { FdService } from '../fd.service';
import { FD } from '../../model/entity/fd';
import { NgForm } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { environment } from 'src/environments/environment';
import { StaffCategoryService } from 'src/app/shared/staff-category.service';
//import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
@Component({
  selector: 'app-fd',
  templateUrl: './fd.component.html',
  styleUrls: ['./fd.component.css']
})
export class FdComponent implements OnInit {
  id?: any;
  empId: any;
  empName?: string;
  fd: FD[] = [];
  fd1?: FD;
  showLoadingIndicator: boolean = false;
  loaderURL:string='';
  recordFound: number = -1;
  isGenerated: boolean = false;
  title?: string;
  button?: string;
  dated: Date = new Date();
  startDate: Date = new Date();
  endDate: Date = new Date();
  closingDate: Date = new Date();
  bankName: string = '';
  fdrNo: string = '';
  roi: number = 0.0;
  fdrAmount: number = 0;
  duration: number = 0;
  maturityAmount: number = 0;
  interestEarned: number = 0
  actualMaturityAmount: number = 0;
  actualInterestEarned: number = 0;
  remarks:string='';
  status: String = '';
  staffCategories: { value: number, label: string }[] = [];
  datePickerConfig?: Partial<BsDatepickerConfig>;
  constructor(private fdService: FdService, private route: ActivatedRoute,private staffCategoryService:StaffCategoryService) {
    this.title = "Create FDR for ..";
    this.button = "Save";
    var dt = new Date();
    this.datePickerConfig = Object.assign({},
      {
        containerClass: 'theme-dark-blue',
        showWeekNumbers: false,
        minDate: new Date(dt.getDay() - 20880),
        maxDate: new Date(),
        dateInputFormat: 'DD-MM-YYYY',
      });
    var dt = new Date();
    this.datePickerConfig = Object.assign({},
      {
        containerClass: 'theme-dark-blue',
        showWeekNumbers: false,
        minDate: new Date(dt.getDay() - 280),
        //maxDate:new Date(),
        dateInputFormat: 'DD-MM-YYYY',
      });
    //this.dated=dt;
    this.loaderURL=environment.loaderUrl;
  }
  ngOnInit(): void {
    /*this.selectedId=this.dialogData['id'];
    this.selectedName=this.dialogData['empName'];*/
    this.empId = this.route.snapshot.params['empId'];
    this.empName = this.route.snapshot.params['empName'];
    //this.id=this.selectedId;
    console.log('empId', this.empId);
    this.button = "Save";
    this.staffCategoryService.getStaffCategories().subscribe(categories => {
      this.staffCategories = categories;
    })
    this.refreshList();
  }
  refreshList() {
    this.fdService.getEmployeeFDs(this.empId).subscribe((res) => {
      //this.fdService.fd=res as FD[];
      this.fd = res;
      console.log(res);
      this.title = "Create FDR for " + this.empName;
      this.button = "Save";
    })
  }
  onSubmit(form: NgForm): void {
    //console.log('form submitted');
    if (form.value.id == "" || form.value.id == null) {
      this.fdService.postFD(form.value).subscribe((res) => {
        Swal.fire({
          title: 'Saved!',
          text: 'Record Saved Successfully ',
          icon: 'success',
          confirmButtonText: 'Ok'
        })
        this.refreshList();
        form.reset();
      });
    }
    else {
      this.fdService.updateFD(form.value).subscribe((res) => {
        Swal.fire({
          title: 'Saved!',
          text: 'Record Updated Successfully ',
          icon: 'success',
          confirmButtonText: 'Ok'
        })
        this.refreshList();
        form.reset();
      });
    }
  }
  edit(fd: FD): void {
    this.id = fd.id;
    this.dated = fd.dated;
    this.startDate = new Date(fd.startDate);
    this.endDate = new Date(fd.endDate);
    this.closingDate = new Date(fd.closingDate);
    this.bankName = fd.bankName;
    this.fdrNo = fd.fdrNo;
    this.roi = fd.roi;
    this.fdrAmount = fd.fdrAmount;
    this.duration = fd.duration;
    this.maturityAmount = fd.maturityAmount;
    this.interestEarned = fd.interestEarned
    this.actualMaturityAmount = fd.actualMaturityAmount;
    this.actualInterestEarned = fd.actualInterestEarned;
    this.remarks=fd.remarks;
    //this.status = fd.status;
    this.button = 'Update';
    this.gotoTop();
  }
  delete(id: number) {
    if (confirm('Are you sure to delete this record?') == true) {
      this.fdService.deleteFD(id).subscribe((res) => {
        //this.resetForm(form);
        this.refreshList();
        alert('record deleted successfully');
      });
    }
  }
  calculateDuration() {
    var date1 = new Date(this.startDate);
    var diff = Math.abs(this.startDate.getTime() - this.endDate.getTime());
    var diffDays = Math.ceil(diff / (1000 * 3600 * 24));
    this.duration = diffDays;
  }
  calculateInterest() {
    this.interestEarned = this.maturityAmount - this.fdrAmount;
  }
  calculateActualInterestEarned() {
    this.actualInterestEarned = this.actualMaturityAmount - this.fdrAmount;
  }
  close(id: number){
    const box = document.getElementById('closing');
    if (box != null) {
      // ✅ Add class
       box.classList.add('panel-collapse', 'collapse','in');
    }
    this.status='Closed'
  }
  copy(fd: FD): void {
    //this.id = fd.id;
    this.dated = fd.dated;
    this.startDate = new Date(fd.startDate);
    this.endDate = new Date(fd.endDate);
    this.closingDate = new Date(fd.closingDate);
    this.bankName = fd.bankName;
    this.fdrNo = fd.fdrNo;
    this.roi = fd.roi;
    this.fdrAmount = fd.fdrAmount;
    this.duration = fd.duration;
    this.maturityAmount = fd.maturityAmount;
    this.interestEarned = fd.interestEarned
    this.actualMaturityAmount = fd.actualMaturityAmount;
    this.actualInterestEarned = fd.actualInterestEarned;
    this.status = fd.status;
    this.button = 'Copy';
    this.gotoTop();
  }
  gotoTop(){
    window.scroll({
      top:120,
      left:0,
      behavior:'smooth'
    });
  }
}
