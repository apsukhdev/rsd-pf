import { Component, OnInit } from '@angular/core'
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgForm } from '@angular/forms';
import { ReportService } from '../report.service';

import { EmployeePF } from 'src/app/model/view/employee-pf';
import { DatePipe } from '@angular/common';
import { NgxPrintModule } from 'ngx-print';
import { Event, Router, NavigationStart, NavigationEnd, RouterEvent } from '@angular/router';
import { environment } from 'src/environments/environment';
import { StaffCategoryService } from 'src/app/shared/staff-category.service';
@Component({
  selector: 'app-monthly-report',
  templateUrl: './monthly-report.component.html',
  styleUrls: ['./monthly-report.component.css']
})
export class MonthlyReportComponent implements OnInit {
  pfMonth: Date;
  chequeDate?: Date;
  chequeNo?: number;
  pfType: string = '';
  reportType: string = '0';
  salaryHead: string = '';
  pfColHead: string = '';
  pfRate?: number;
  empPF: any;
  ecr: any;
  title?: string;
  total?: number = 0;
  basicPayTotal?: number = 0;
  basicPayAdminChargesTotal?: number = 0;//used to store basic pay for admin charges, if basic pay <15000 consider basic pay 15000 in some case
  daTotal?: number = 0;
  grossPayTotal?: number = 0;
  employeeShareTotal?: number;
  employerShareTotal?: number;
  pfTotal: number = 0;
  epsTotal: number = 0;
  isAccountable?: boolean;//used for is account table print
  isGenerated?: boolean;//used for weather report tables shown or not
  adminCharges: number = 0;
  showLoadingIndicator: boolean = false;
  recordFound: number = -1;
  loaderUrl: string = '';
  datePickerConfig?: Partial<BsDatepickerConfig>;
  staffCategories: { value: number, label: string }[] = [];

  monthPickerConfig?: Partial<BsDatepickerConfig>;
  constructor(private reportService: ReportService, private _router: Router, private staffCategoryService: StaffCategoryService) {

    this.loaderUrl = environment.loaderUrl;

    this.basicPayTotal = 0;
    var dt = new Date();
    this.datePickerConfig = Object.assign({},
      {
        containerClass: 'theme-dark-blue',
        showWeekNumbers: false,
        minDate: new Date(dt.getDate() - 20),
        maxDate: new Date(),
        dateInputFormat: 'DD-MM-YYYY',
      });
    this.monthPickerConfig = {
      containerClass: 'theme-dark-blue',
      minMode: 'month',
      adaptivePosition: true,
      dateInputFormat: 'MMMM YYYY',
    }
    this.pfMonth = new Date();

  }

  ngOnInit(): void {
    this.staffCategoryService.getStaffCategories().subscribe(categories => {
      this.staffCategories = categories;
    })
  }
  getCategoryByLabel(label: number) {
    const category = this.staffCategories.find(category => category.value === label);
    return category ? category.label : null; // Returns the value if found, otherwise null
  }
  refreshList() {
    const datepipe: DatePipe = new DatePipe('en-US');
    const monthYear = datepipe.transform(this.pfMonth, 'yyyy-MM');
    this.reportService.pfMonth = monthYear == null ? '' : monthYear;
    this.reportService.salaryHead = this.salaryHead;
    this.reportService.pfType = this.pfType;
    this.reportService.reportType = this.reportType;

    this.reportService.getMonthlyReport().subscribe((res) => {
      //this.reportService.empPF = res as EmployeePF[];
      this.recordFound = res.length;
      if (res.length == 0)
        this.isGenerated = false;
      this.empPF = res;
      this.title = "report for.." + this.pfMonth;
      //console.log(res);
      this.getSum();
      var rt = parseInt(this.reportType);
      switch (rt) {

        case 1://95% 10% CPF
          // this.salaryHead = "95% Grant in Aid Teaching Staff";
          this.isAccountable = false;
          this.pfColHead = "CPF";
          this.pfRate = 10;
          break;
        case 2://75% 10% CPF
          //  this.salaryHead = "75% Grant in Aid Teaching Staff";
          this.isAccountable = false;
          this.pfColHead = "CPF";
          this.pfRate = 10;
          break;
        case 3://95% 12% Teaching staff
          // this.salaryHead = "95% Grant in Aid Teaching Staff";
          this.isAccountable = true;
          this.pfColHead = "EPF";
          this.pfRate = 12;
          break;
        case 4://95% 12% Non Teaching Staff
          // this.salaryHead = "95% Grant in Aid Non Teaching Staff";
          this.isAccountable = true;
          this.pfColHead = "EPF";
          this.pfRate = 12;
          break;
        case 5://UG Self Finance Teaching Staff-1
          // this.salaryHead = "Management Teaching Staff Regular";
          this.isAccountable = true;
          this.pfColHead = "EPF";
          this.pfRate = 12;
          break;
        case 6:// Innovative staff
          this.isAccountable = true;
          this.pfColHead = "EPF";
          this.pfRate = 12;
          break;
        case 7://  Management Education Staff
          //  this.salaryHead = "Management Education Department";
          this.isAccountable = true;
          this.pfColHead = "EPF";
          this.pfRate = 12;
          break;
        case 8://Management  Non Teaching  staff
          //  this.salaryHead = "Management Non Teaching Staff";
          this.isAccountable = true;
          this.pfColHead = "EPF";
          this.pfRate = 12;
          break;
        case 9://Casual Staff
          //  this.salaryHead = "Casual Staff";
          this.isAccountable = true;
          this.pfColHead = "EPF";
          this.pfRate = 12;
          break;
        case 10://GIA 75% Non Teaching Staff
          this.isAccountable = false;
          this.pfColHead = "CPF";
          this.pfRate = 10;
          break;
        case 11://management Teaching Staff 12% -3 Teachers
          // this.salaryHead = "Management Teaching Staff Regular";
          this.isAccountable = true;
          this.pfColHead = "EPF";
          this.pfRate = 12;
          break;
        case 12://PG Self Finance Teaching Staff-2
          this.isAccountable = true;
          this.pfColHead = "EPF";
          this.pfRate = 12;

          break;
        case 13://UG Self Finance Teaching Staff-2
          this.isAccountable = true;
          this.pfColHead = "EPF";
          this.pfRate = 12;
          break;
        default:
          this.salaryHead = "default head";
          this.isAccountable = false;
          this.pfColHead = "default";
          this.pfRate = 25;
      }
      const categoryValue = this.getCategoryByLabel(rt);
      this.salaryHead = categoryValue !== null ? categoryValue : '';
      this.showLoadingIndicator = false;
    })
  }
  getReport(): void {
    this.showLoadingIndicator = true;
    this.refreshList();
    this.isGenerated = true;
  }
  getSum() {
    this.basicPayTotal = 0;
    this.daTotal = 0;
    this.grossPayTotal = 0;
    this.employeeShareTotal = 0;
    this.employerShareTotal = 0;
    this.pfTotal = 0;
    this.epsTotal = 0;
    this.basicPayAdminChargesTotal = 0;
    var rt = parseInt(this.reportType);
    for (var i = 0; i < this.empPF.length; i++) {
      this.basicPayTotal += this.empPF[i].basicPay;
      this.daTotal += this.empPF[i].da;
      this.grossPayTotal += this.empPF[i].grossPay;
      this.employeeShareTotal += this.empPF[i].employeeShare;
      this.employerShareTotal += this.empPF[i].employerShare;
      this.pfTotal += this.empPF[i].totalPF;
      this.epsTotal += this.empPF[i].eps;

      if (rt == 3)
        this.basicPayAdminChargesTotal += this.empPF[i].basicPay;//<15000?15000:this.empPF[i].basicPay;
      else if (rt == 4)
        this.basicPayAdminChargesTotal += this.empPF[i].basicPay < 15000 ? 15000 : this.empPF[i].basicPay;
      else if (rt == 5)
        this.basicPayAdminChargesTotal += this.empPF[i].basicPay > 15000 ? 15000 : this.empPF[i].basicPay;
      else if (rt == 6)
        this.basicPayAdminChargesTotal += this.empPF[i].basicPay > 15000 ? 15000 : this.empPF[i].basicPay;
      else if (rt == 7)
        this.basicPayAdminChargesTotal += this.empPF[i].basicPay > 15000 ? 15000 : this.empPF[i].basicPay;
      else if (rt == 8)
        this.basicPayAdminChargesTotal += this.empPF[i].basicPay > 15000 ? 15000 : this.empPF[i].basicPay;
      else if (rt == 9)
        this.basicPayAdminChargesTotal += this.empPF[i].basicPay > 15000 ? 15000 : this.empPF[i].basicPay;
    }
    this.adminCharges = Math.round(this.basicPayAdminChargesTotal * .5 / 100);
    var rt = parseInt(this.reportType);
    //console.log(this.adminCharges);
    //this.adminCharges = Math.round(this.employeeShareTotal * .05);
    if (this.adminCharges < 500)
      this.adminCharges = 500;
  }
  onPrint(divName: any): void {
    const printContents = document.getElementById(divName)?.innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContents !== undefined ? printContents : 'unable to get data to print';
    window.print();
    document.body.innerHTML = originalContents;
  }
  generateECR() {
    const datepipe: DatePipe = new DatePipe('en-US');
    const monthYear = datepipe.transform(this.pfMonth, 'yyyy-MM');
    const pfMonth = monthYear == null ? '' : monthYear;
    this.reportService.getECR(pfMonth + '', this.reportType).subscribe((res => {
      this.ecr = res;
      //console.log(this.ecr);
      this.downloadTextFile(this.ecr,pfMonth+'_'+this.reportType);
    }))
  }

  downloadTextFile(data: any[], filename: string = 'ecr_data.txt') {
     if (!Array.isArray(data) || data.length === 0) {
    console.error('No data available to export.');
    return;
  }
    // Get all keys from the first object in exact order
    const keys = Object.keys(data[0]);

    // Build text rows with all keys, no header
    const textRows = data.map(row =>
      keys.map(key => {
        const value = row[key] ?? '';
        return `${value}`; // Wrap in quotes to handle commas safely
      }).join('#~#')
    );

    const textContent = textRows.join('\r\n');

    // Create Blob and trigger download
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }




  clear(): void {
    this.isGenerated = false;
    //console.log(this.isGenerated);

  }
}
