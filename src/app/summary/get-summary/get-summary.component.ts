import { Component, OnInit } from '@angular/core';
import { SummaryService } from '../summary.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import Swal from 'sweetalert2';
import { environment } from 'src/environments/environment';
@Component({
  selector: 'app-get-summary',
  templateUrl: './get-summary.component.html',
  styleUrls: ['./get-summary.component.css']
})
export class GetSummaryComponent implements OnInit {
  summary: any;
  dayBook: any;
  isSummary: boolean = false;
  isDayBook: boolean = false;
  printDate:string='';
  printHeading:string='';
  summaryForm!: FormGroup;
  summaryHeading: string[] = [];//for table heading
  dayBookHeading: string[] = [];//for table heading
  //total: number[]=[];
  total: { [key: string]: number } = {};
  showLoadingIndicator: boolean = false;
  loaderUrl: string = '';
  constructor(private summaryService: SummaryService, private fb: FormBuilder) {
    this.loaderUrl = environment.loaderUrl;
    this.summaryForm = this.fb.group({
      tdate: [this.getCurrentDate()]
    })
  }

  ngOnInit(): void {
    this.summaryHeading = this.getSumamryHeading();
    this.dayBookHeading = this.getDayBookHeading();
  }
  getSummary(excludeAdjust: boolean = false): void {
    this.showLoadingIndicator=true;
    this.isDayBook = false;
    const tdate = this.summaryForm.get('tdate')?.value;
    this.printDate=tdate;
    this.printHeading=excludeAdjust?"Summary Adjustment":"Summary";
    this.summaryService.getSummaryByDate(tdate,excludeAdjust).subscribe({
      next: (res) => {
        this.summary = res;
        console.log(res.length, '--', res);
        if (res.length > 0) {
          this.isSummary = true;
          this.calculateSummaryTotals();
        }
        else {
          this.isSummary = false;
        }
        this.showLoadingIndicator=false;
      },
      error: (err) => {
        console.error('Error fetching Summary:', err);
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Error fetching Summary: No data found for the given parameters",
          // footer: '<a href="#">Why do I have this issue?</a>'
        });
        // Handle SubHeadFees error (e.g., show an error message)
        this.isSummary = false;
        this.showLoadingIndicator=false;
      },
    });
  }
  getDayBook(excludeAdjust: boolean = false): void {
    this.showLoadingIndicator=true;
    this.isSummary = false;
    const tdate = this.summaryForm.get('tdate')?.value;
    this.printDate=tdate;
    this.printHeading=excludeAdjust?"Day Book Adjustment":"Day Book";
    this.summaryService.getDayBookByDate(tdate,excludeAdjust).subscribe({
      next: (res) => {
        this.dayBook = res;
        console.log(res.length, 'day book ', res);
        if (res.length > 0) {
          this.isDayBook = true;
          //this.getDayBookTotal();
          this.calculateDayBookTotals();
        }
        else {
          this.isDayBook = false;
        }
        this.showLoadingIndicator=false;
      },
      error: (err) => {
        console.error('Error fetching Day Book:', err);
        // Handle SubHeadFees error (e.g., show an error message)
        this.isDayBook = false;
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Error fetching Day Book: No data found for the given parameters for Day Book",
          // footer: '<a href="#">Why do I have this issue?</a>'
        });
        this.showLoadingIndicator=false;
      },

    });
  }
  getDayBookAdjustment(): void {
       this.getDayBook(true); // Call with excludeAdjust = true
  }
  getSummaryAdjustment():void{
    this.getSummary(true);
  }
  getSumamryHeading(): string[] {
    const heading: string[] = [
      "Receipt No",
      "Roll No",
      "Amount",
      "Admission Fee",
      "Tuition Fee",
      "Late Payment Fine",
      "Late Admission Fee",
      "Re-Admission Fee",
      "Fine",
      "Registration Fee",
      "Enrollment",
      "Continuation Fee",
      "University Charges",
      "VC ApprovalLate Fee",
      "Migration Fee",
      "Practical Centre Charges",
      "Examination Charges",
      "Environement Exam",
      "PupinCharges",
      "Dilapidation On TextBook",
      "Practical Exam. Fee",
      "Add On Exam Fee",
      "Flag Charges",
      "UGC",
      "Student Insurance",
      "Gym Charges",
      "House Exam",
      "College Security",
      "Amulgamated Fund Charges",
      "NCC",
      "Retirement Benefit Fund",
      "Internet DigitalLibrary Charges",
      "Electricity Charges",
      "ICarg Charges",
      "NSS Fee",
      "Lab Charges Science Breakage",
      "Student Aid Fund",
      "Hostel Charges",
      "Student Scholarship Fund",
      "Text Book Security",
      "Honours Fund",
      "Computer General",
      "csc",
      "Information Technology",
      "Computer Application",
      "Summer Training Camp Charges",
      "College Yearly Charges",
      "College Running And Maintainance",
      "Add On Course",
      "Parking Charges",
      "Environment Education",
      "Breakage Charges",
      "Misc",
      "Total"
    ];
    return heading;
  }
  getDayBookHeading(): string[] {
    const heading: string[] = [
      "Receipt No",
      "Roll No",
      "Amount",
      "GIA 2582",
      "PU Charges",
      "A.F. 1221",
      "RBF",
      "UGC",
      "UG Self",
      "PG Self",
      "Mgt. A/c 540",
      "Total"
    ]
    return heading;
  }

  calculateDayBookTotals(): void {
    /* const keys = [
       'Amount',
       'GrantInAid',
       'PUCharges',
       'AmalgamatedFund',
       'CollegeAccount',
       'UGC',
       'RBF',
       'UGSelf',
       'PGSelf',
       'Total'
     ];*/
    const keys = Object.keys(this.dayBook[0]);
    keys.forEach((key: any) => {
      this.total[key] = this.dayBook.reduce((sum: any, row: any) => sum + parseFloat((row[key] || 0)), 0);
    });
   // console.log('total ', this.total);
  }
  calculateSummaryTotals(): void {
    const keys = Object.keys(this.summary[0]);
    keys.forEach((key: any) => {
     // console.log('key ', key)
      this.total[key] = this.summary.reduce((sum: any, row: any) => sum + parseFloat((row[key] || 0)), 0);
    });
   // console.log('total summary ', this.total);
  }
  private getCurrentDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0'); // Add leading zero for month
    const day = today.getDate().toString().padStart(2, '0'); // Add leading zero for day
    return `${month}/${year}/${day}`;
  }
}
