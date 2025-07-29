import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Basic } from '../../model/view/basic';
import { EmployeePF } from '../../model/view/employee-pf';
import { PF } from '../../model/entity/pf';
import { PfService } from '../pf.service';
import { ReportService } from '../report.service';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DatePipe, formatDate } from '@angular/common';
import Swal from 'sweetalert2';
import { BasicService } from '../basic.service';
import { environment } from 'src/environments/environment';
import { StaffCategoryService } from 'src/app/shared/staff-category.service';

@Component({
  selector: 'app-ppf',
  templateUrl: './pf.component.html',
  styleUrls: ['./pf.component.css']
})
export class PfComponent implements OnInit {
  selectedId?: any;
  basic: any;
  pfMonth: Date = new Date();
  reportType: number = 0;
  pf: PF[] = [];
  title?: string;
  button?: string;
  eps: number = 1250;
  totalBasicPay: number = 0;
  totalDA: number = 0;
  totalGross: number = 0;
  totalShare1: number = 0;
  totalShare2: number = 0;
  totalPF: number = 0;
  totalEPS: number = 0;
  isGenerated: boolean = false;
  isBasicLoaded: boolean = false;//this wil lmaintain the state when to call basic load
  readonly retirementAge = 60;
  showLoadingIndicator: boolean = false;
  loaderURL: string = '';
  recordFound: number = -1;
  monthPickerConfig?: Partial<BsDatepickerConfig>;
  staffCategories: { value: number, label: string }[] = [];
  constructor(private basicService: BasicService, private pfService: PfService, private staffCategoryService: StaffCategoryService, private reportService: ReportService) {
    this.monthPickerConfig = {
      containerClass: 'theme-dark-blue',
      minMode: 'month',
      adaptivePosition: true,
      dateInputFormat: 'MMMM YYYY',
    }
    // this.pfForm.controls['dors'].setValue(new Date());
  }

  ngOnInit(): void {
    this.refreshList();
    this.loaderURL = environment.loaderUrl;
    this.staffCategoryService.getStaffCategories().subscribe(categories => {
      this.staffCategories = categories;
    })

  }
  refreshList() {
  }
  async isGeneratedPF(): Promise<number> {
    // to check wheather already saved records or not
    const datepipe: DatePipe = new DatePipe('en-US');
    var pfm = new Date(this.pfMonth);
    var firstDay = new Date(pfm.getFullYear(), pfm.getMonth(), 1);
    const startMonth = datepipe.transform(firstDay, 'yyyy-MM-dd')!;

    /*this.pfService.getPFStatus(startMonth,this.reportType).subscribe((res:any)=>{
     console.log(res);
    
    });*/
    const status = await this.pfService.getPFStatus(startMonth, this.reportType);
    
    if (status === true) {
      Swal.fire({
        title: 'PF data already exists for this month.',
        text: 'Do you want to reload it?',
        icon: 'warning',
        showConfirmButton: true,
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: 'Yes',
        denyButtonText: 'No',
        cancelButtonText: 'Cancel'
      }).then((result) => {
        if (result.isConfirmed) {
          //load the saved pf data in basic
          this.pfService.getPFSaved(startMonth, this.reportType).subscribe(res => {
            this.basic = res;
            this.generatePF(startMonth, true);//true means basic is filled
          });
        } else if (result.isDenied) {
          // User clicked No
          this.generatePF(startMonth, false);
        } else if (result.isDismissed) {
          // User clicked Cancel or clicked outside
          Swal.fire('Cancelled by user.', '', 'info');
        }
      });
    } else {
      this.generatePF(startMonth,false);
    }

    return 0;
  }

//isBasic-true, means basic is filledany
  generatePF(startMonth: string, isBasic: boolean): void {

    this.basicService.getBasicListWithEName(startMonth + '', this.reportType).subscribe((res: any) => {
      if (!isBasic) {
        this.basic = res;
      }
      this.title = "Create Basic for..";
      this.button = "Save";
      this.recordFound = res.length;
      if (res.length == 0)
        this.isGenerated = false;
      else
        this.isGenerated = true;
      this.pf.splice(0, this.pf.length);//emptying object
      for (var i = 0; i < this.basic.length; i++) {
        this.basic[i].totalDA = Math.round(this.basic[i].basicPay * this.basic[i].da / 100);
        this.basic[i].gross = Math.round(this.basic[i].totalDA + parseInt(this.basic[i].basicPay));
        if (this.basic[i].ppfType === "CPF 10% of BP") {
          this.basic[i].share1 = Math.round(this.basic[i].basicPay * this.basic[i].cpf / 100);
          this.basic[i].share2 = Math.round(this.basic[i].basicPay * this.basic[i].cpf / 100);
          this.basic[i].eps = 0;
          this.basic[i].totalPF = this.basic[i].share1 + this.basic[i].share2;
        }
        else if (this.basic[i].ppfType === "EPF 12% of Basic") {
          this.basic[i].eps = 1250;
          /* was used before May 2023 */
          /*this.basic[i].share1 = Math.round((this.basic[i].basicPay + (this.basic[i].basicPay * this.basic[i].da / 100)) * this.basic[i].epf / 100);
          this.basic[i].share2 = Math.round((this.basic[i].basicPay + (this.basic[i].basicPay * this.basic[i].da / 100)) * this.basic[i].epf / 100 - this.basic[i].eps);
          */
          // now onwards 12% only on basic pay
          this.basic[i].share1 = Math.round(this.basic[i].basicPay * this.basic[i].epf / 100);
          this.basic[i].share2 = Math.round(this.basic[i].basicPay * this.basic[i].epf / 100 - this.basic[i].eps);
          if (this.basic[i].share1 < 1800) {
            this.basic[i].share1 = 1800;//for Naveen, Ram Lakhan and Jai Parkash
            this.basic[i].share2 = 1800 - this.basic[i].eps;
          }
          //getting retirement time - last 24 months no eps, means no deduction in share2
          if (new Date(this.basic[i].dob) !== undefined)
            if (this.getRetiringMonths(this.basic[i].dob) <= 24) {
              this.basic[i].share2 = this.basic[i].share2 + this.basic[i].eps;
              this.basic[i].eps = 0;
            }
          this.basic[i].totalPF = this.basic[i].share1 + this.basic[i].share2;
        }
        else if (this.basic[i].ppfType === "EPF 12% of Basic+DA-Max-1800") {
          this.eps = Math.round(this.basic[i].basicPay * 8.33 / 100);
          /*this.basic[i].share1 = Math.round((this.basic[i].basicPay + (this.basic[i].basicPay * this.basic[i].da / 100)) * this.basic[i].epf / 100);
          this.basic[i].share2 = Math.round((this.basic[i].basicPay + (this.basic[i].basicPay * this.basic[i].da / 100)) * this.basic[i].epf / 100 - this.eps);*/
          this.basic[i].share1 = Math.round(this.basic[i].basicPay * this.basic[i].epf / 100);
          this.basic[i].share2 = Math.round(this.basic[i].basicPay * this.basic[i].epf / 100 - this.basic[i].eps);

          this.basic[i].eps = this.basic[i].share1 - this.basic[i].share2;

          if (this.basic[i].share1 > 1800) {
            this.basic[i].share1 = 1800;
            this.basic[i].share2 = 550;
            this.basic[i].eps = this.basic[i].share1 - this.basic[i].share2;
          }
          this.basic[i].totalPF = this.basic[i].share1 + this.basic[i].share2;
        }
        else {
          this.basic[i].share1 = 0;
          this.basic[i].share2 = 0;
          this.basic[i].eps = 0;
          this.basic[i].totalPF = 0;
        }
        const date = new Date(this.pfMonth);
        const offset = date.getTimezoneOffset();
        if (offset < 0) {
          date.setHours(12, 0, 0);
        }
        this.pfMonth = new Date(date);
        //copying data into object for saving 
        this.pf.push({
          empId: this.basic[i].id,
          basicPay: this.basic[i].basicPay,
          da: this.basic[i].totalDA,
          grossPay: this.basic[i].gross,
          employeeShare: this.basic[i].share1 === undefined ? (this.basic[i].share1 = 0) : this.basic[i].share1,
          employerShare: this.basic[i].share2 === undefined ? (this.basic[i].share2 = 0) : this.basic[i].share2,
          totalPF: this.basic[i].totalPF,
          eps: this.basic[i].eps === undefined ? 0 : this.basic[i].eps,
          pfDate: new Date(this.pfMonth),
          reportType: this.reportType
        });
      }
    });

  }
  //called when there is any update in basic 
  generatePF1(i: number): void {
    this.basic[i].totalDA = Math.round(this.basic[i].basicPay * this.basic[i].da / 100);
    this.basic[i].gross = Math.round(this.basic[i].totalDA + parseInt(this.basic[i].basicPay));
    if (this.basic[i].ppfType === "CPF 10% of BP") {
      this.basic[i].share1 = Math.round(this.basic[i].basicPay * this.basic[i].cpf / 100);
      this.basic[i].share2 = Math.round(this.basic[i].basicPay * this.basic[i].cpf / 100);
      this.basic[i].eps = 0;
      this.basic[i].totalPF = this.basic[i].share1 + this.basic[i].share2;
    }
    else if (this.basic[i].ppfType === "EPF 12% of Basic") {
      /* was used before May 2023 */
      /*this.basic[i].share1 = Math.round((this.basic[i].basicPay + (this.basic[i].basicPay * this.basic[i].da / 100)) * this.basic[i].epf / 100);
      this.basic[i].share2 = Math.round((this.basic[i].basicPay + (this.basic[i].basicPay * this.basic[i].da / 100)) * this.basic[i].epf / 100 - this.basic[i].eps);
      */
      // now onwards 12% only on basic pay

      this.basic[i].share1 = Math.round(this.basic[i].basicPay * this.basic[i].epf / 100);
      this.basic[i].share2 = Math.round(this.basic[i].basicPay * this.basic[i].epf / 100 - this.basic[i].eps);
      //console.log(this.basic[i].share1, ', ', this.basic[i].share2)
      if (this.basic[i].share1 < 1800) {
        this.basic[i].share1 = 1800;//for Naveen, Ram Lakhan and Jai Parkash
        this.basic[i].share2 = 1800 - this.basic[i].eps;
      }
      if (new Date(this.basic[i].dob) !== undefined)
        if (this.getRetiringMonths(this.basic[i].dob) <= 24) {
          this.basic[i].share2 = this.basic[i].share2 + this.basic[i].eps;
          this.basic[i].eps = 0;
        }
      this.basic[i].totalPF = this.basic[i].share1 + this.basic[i].share2;
    }
    else if (this.basic[i].ppfType === "EPF 12% of Basic+DA-Max-1800") {
      this.eps = Math.round(this.basic[i].basicPay * 8.33 / 100);
      this.basic[i].share1 = Math.round(this.basic[i].basicPay * this.basic[i].epf / 100);
      this.basic[i].share2 = Math.round(this.basic[i].basicPay * this.basic[i].epf / 100 - this.eps);
      this.basic[i].eps = this.basic[i].share1 - this.basic[i].share2;
      if (this.basic[i].share1 > 1800) {
        this.basic[i].share1 = 1800;
        this.basic[i].share2 = 550;
        this.basic[i].eps = this.basic[i].share1 - this.basic[i].share2;
      }
      this.basic[i].totalPF = this.basic[i].share1 + this.basic[i].share2;
    }
    else {//in case on adhoc
      this.basic[i].share1 = 0;
      this.basic[i].share2 = 0;
      this.basic[i].eps = 0;
      this.basic[i].totalPF = 0;
    }
    //removing object for insertion
    const removeIndex = this.pf.findIndex(emp => emp.empId === this.basic[i].id);
    this.pf.splice(removeIndex, 1);
    //inserting the modfied object 
    this.pf.push({
      empId: this.basic[i].id,
      basicPay: this.basic[i].basicPay,
      da: this.basic[i].totalDA,
      grossPay: this.basic[i].gross,
      employeeShare: this.basic[i].share1,
      employerShare: this.basic[i].share2,
      totalPF: this.basic[i].totalPF,
      eps: this.basic[i].eps,
      pfDate: this.pfMonth,
      reportType: this.reportType,
    });
    this.isGenerated = true;
  }
  reset(): void {
    this.isGenerated = false;
    this.refreshList();
  }
  savePFForm() {
    //disabling saved data
    this.pfService.updatePF(this.pf[0]).subscribe((res) => {
      this.saveEmployeePF();
    });

  }
  onKeyUpEvent(event: any, index: number) {
    this.basic[index].basicPay = parseInt(event.target.value);
    this.generatePF1(index);
  }
  onBlur(event: any, index: number) {
    this.basic[index].basicPay = parseInt(event.target.value);
    this.generatePF1(index);
  }
  onSubmit(): void {
  }
  saveEmployeePF(): void {
    this.pfService.postPF(this.pf).subscribe((res) => {
      // alert(res);
      Swal.fire({
        title: 'Saved!',
        text: 'Record Saved Successfully ',
        icon: 'success',
        confirmButtonText: 'Ok'
      })
      this.refreshList();
      this.isGenerated = false;
    });
  }
  getRetiringMonths(db: Date): number {
    var dob = new Date(db);
    var mm = dob.getMonth();
    var yy = dob.getFullYear();
    var current_mm = new Date().getMonth();
    var current_yy = new Date().getFullYear();
    var diff_yy = current_yy - yy;
    var diff_mm = current_mm - mm;
    var totalmonths = diff_yy * 12 + diff_mm;
    var remaining_months = this.retirementAge * 12 - totalmonths;
    return remaining_months;
  }
}
