import { Component, OnInit, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup, FormBuilder, FormArray, Validators, AbstractControl } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Subject } from 'rxjs';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { ReportType } from 'src/app/model/enum/report';
import Swal from 'sweetalert2';
import { Employee } from '../../model/entity/employee'
import { EmployeeService } from '../employee.service';
import { LeaveService } from '../leave/leave.service';
import { MatDialog } from '@angular/material/dialog';
import { BasicInfoComponent } from '../basic-info/basic-info.component';
import { FdComponent } from '../generate/fd.component';
import { environment } from 'src/environments/environment';
import { StaffCategoryService } from 'src/app/shared/staff-category.service';
//import { DataTableDirective } from 'angular-datatables';

@Component({
  selector: 'app-personal-info',
  templateUrl: './personal-info.component.html',
  styleUrls: ['./personal-info.component.css']
})
export class PersonalInfoComponent implements OnInit, OnDestroy {
  @ViewChild('dialogRef')

/*
  dtOptions: any = {};
  dtTrigger: Subject<any> = new Subject<any>();

  @ViewChild(DataTableDirective, { static: false })
  datatableElement: any = DataTableDirective;
*/
  dialogRef!: TemplateRef<any>;
  showLoadingIndicator: boolean = false;
  loaderURL: string = '';
  selectedReportType: number = 0;
  reportTypeEnum = ReportType;
  employee: any;
  button?: string;
  title?: string;
  submitted = false;
  staffLeaveCategory: any;
  dobDatePickerConfig: Partial<BsDatepickerConfig>;
  dojDatePickerConfig: Partial<BsDatepickerConfig>;
  dolDatePickerConfig: Partial<BsDatepickerConfig>;
  staffCategories: { value: number, label: string }[] = [];
  constructor(private fb: FormBuilder, private employeeService: EmployeeService, private leaveService: LeaveService, public dialog: MatDialog,private staffCategoryService:StaffCategoryService) {
    var dt = new Date();
    this.dobDatePickerConfig = Object.assign({},
      {
        containerClass: 'theme-dark-blue',
        showWeekNumbers: false,
        minDate: new Date(dt.getDay() - 20880),
        maxDate: new Date(),
        dateInputFormat: 'DD-MM-YYYY',
      });
    this.empForm.controls['dob'].setValue(new Date());

    this.dojDatePickerConfig = Object.assign({},
      {
        containerClass: 'theme-dark-blue',
        showWeekNumbers: false,
        minDate: new Date(dt.getDay() - 280),
        maxDate: new Date(),
        dateInputFormat: 'DD-MM-YYYY',
      });
    this.empForm.controls['doj'].setValue(new Date());

    this.dolDatePickerConfig =
    {
      containerClass: 'theme-dark-blue',
      showWeekNumbers: false,
      minDate: new Date(dt.getDay() - 165),
      maxDate: new Date(),
      dateInputFormat: 'DD-MM-YYYY',
    }
    // this.empForm.controls['dol'].setValue(new Date());

  }

  empForm = this.fb.group({
    id: [],
    empName: ['', Validators.required],
    fatherName: ['', Validators.required],
    aadhar: [''],
    cAddress: [''],
    pAddress: [''],
    category: ['General'],
    subCategory: ['N/A'],
    mobile: [''],
    phone: [''],
    eMail: [''],
    dob: [''],
    doj: [''],
    dol: [''],
    reportType: ['0'],
    leaveCategory:['0'], //added on 15-04-24
    gender:['Male'],
    uan:['']//Universal Account Number added on 21-07-2025
  }
  );
  get f() { return this.empForm.controls; }

  get details() {
    return this.empForm.get('details') as FormArray;
  }
  get empFormControl() {
    return this.empForm.controls;
  }
  getEnumKeys(enumObject: any) {
    return Object.keys(enumObject).filter(key => !isNaN(Number(enumObject[key])));
  }
  getReportTypeKeys(): string[] {
    return Object.keys(this.reportTypeEnum);
  }
  ngOnInit(): void {
    this.leaveService.getStaffCategory().subscribe((res: any) => {
      this.staffLeaveCategory = res;
    })
    this.staffCategoryService.getStaffCategories().subscribe(categories => {
      this.staffCategories = categories;
    })
    this.refreshList('');
    /*this.dtOptions = {
      pagingType: 'full_numbers',
      pageLength: 10,
      processing: true,
      dom: 'Bfrtip',
      buttons: [
        'copy', 'csv', 'excel', 'print'
      ]
    };*/

    this.title = "Create Employee";
    this.button = "Save";
    this.loaderURL = environment.loaderUrl;

  }
  onSubmit(): void {
    //console.log(this.empForm.value);
    this.submitted = true;
    /*Swal.fire({
      title: 'Saved!',
      text: 'Record Saved Successfully',
      icon: 'success',
      confirmButtonText: 'Ok'
      })*/
    console.log(this.empForm.value);
    this.saveEmployee();
  }
  saveEmployee(): void {
    if (this.empForm.controls['id'].value === null) {
      this.employeeService.postEmployee(this.empForm.value).subscribe((res) => {
        this.empForm.reset();
        this.refreshList('save');
        Swal.fire({
          title: 'Saved!',
          text: 'Record Saved Successfully',
          icon: 'success',
          confirmButtonText: 'Ok'
        })
        // this.refreshList();
      });
    }
    else {
      this.employeeService.putEmployee(this.empForm.value).subscribe((res) => {
        this.empForm.reset();
        this.refreshList('update');
        Swal.fire({
          title: 'Updated!',
          text: 'Record Updated Successfully',
          icon: 'success',
          confirmButtonText: 'Ok'
        });
      });
    }
  }
  refreshList(str: any) {
    // this.showLoadingIndicator=true;
    this.employeeService.getEmployeeList().subscribe((res) => {
      //  this.employeeService.employee=res as Employee[];
      res.sort((a: any, b: any) => (a.id > b.id) ? -1 : 1)//sorting in descending
      this.employee = res;

      //console.log(res);
      this.showLoadingIndicator = false;
      this.title = "Create Employee";
      this.button = "Save";
      // this.gotoTop();
     /* if (str === '')
        this.dtTrigger.next(this.employee);*/
    }, error => {
      this.showLoadingIndicator = false;
      alert(error.status);

    });


  }
  edit(emp: Employee) {
    this.empForm.patchValue({
      id: emp.id,
      empName: emp.empName,
      fatherName: emp.fatherName,
      aadhar: emp.aadhar,
      cAddress: emp.cAddress,
      pAddress: emp.pAddress,
      category: emp.category,
      subCategory: emp.subCategory,
      mobile: emp.mobile,
      phone: emp.phone,
      eMail: emp.eMail,
      dob: new Date(emp.dob),
      doj: new Date(emp.doj),
      dol: new Date(emp.dol),
      reportType: emp.reportType,
      leaveCategory:emp.leaveCategory,
      gender:emp.gender,
      uan:emp.uan,
      
    })
    const datepipe: DatePipe = new DatePipe('en-US');
    let dt = datepipe.transform(new Date(emp.dol), 'yyyy-MM-dd');
    this.empForm.controls['dol'].setValue(dt);
    this.empForm.controls['doj'].setValue(datepipe.transform(new Date(emp.doj), 'yyyy-MM-dd'));
    this.empForm.controls['dob'].setValue(datepipe.transform(new Date(emp.dob), 'yyyy-MM-dd'));
    this.button = "Update";
    this.title = "Edit Employee Detail"
    this.gotoTop();
  }
  delete(id: string) {
    if (confirm('Are you sure to delete this record?') == true) {
      this.employeeService.deleteEmployee(id).subscribe((res) => {
        // this.resetForm(form);
        this.refreshList('delete');
        alert('record deleted successfully');
      });
    }
  }
  gotoTop() {
    window.scroll({
      top: 120,
      left: 0,
      behavior: 'smooth'
    });


  }
  openBasicDialog(emp: Employee) {
    const myBasicDialog = this.dialog.open(BasicInfoComponent, {
      data: emp,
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
      // Data back from dialog
      //console.log('res',{ res });

    });
    myBasicDialog.afterOpened().subscribe((res) => {
      // Data back from dialog
      //console.log('res',{ res });
      scroll: top;

    });

  }

  copyAddress(): void {
    this.empForm.patchValue({ pAddress: this.empForm.get('cAddress')?.value });
  }
  //not used now
  openFDDialog(emp: Employee) {
    const myFdDialog = this.dialog.open(FdComponent, {
      data: emp,
      height: '100%',
      width: '100%',
      autoFocus: false,
      // disableClose: true
      panelClass: ['w-12/11', 'md:w-12/12', 'xl:w-12/12', '2xl:w-2/12'],
      position: {
        top: '50vh',
        right: '.2vw'
      },
    });
  }
  // for testing purpose on bsdatepicker - problem 29-02-2024 sets 28-02-2024
  onDateSelected(date: Date): void {
    console.log('Selected Date:', date); // Log the selected date for debugging
    const formattedDate = this.formatDate(date);
    console.log(formattedDate)
    this.empForm.controls['dol'].setValue(formattedDate);
  }
  formatDate(date: Date): string {
    const day = ('1' + date.getDate()).slice(-2);
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }
  ngOnDestroy(): void {
   // this.dtTrigger.unsubscribe();
  }
  ngAfterViewInit() {
    //console.log('trigger ', this.dtTrigger);
    // this.dtTrigger.next(this.employee);
  }
}
//this.end = datepipe.transform(new Date() ,'yyyy-MM-dd');