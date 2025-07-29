import { Component, OnInit } from '@angular/core';
import { SummaryService } from '../summary.service';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import Swal from 'sweetalert2';
import * as uuid from 'uuid';
import { environment } from 'src/environments/environment';
@Component({
  selector: 'app-summary-adjustment',
  templateUrl: './summary-adjustment.component.html',
  styleUrls: ['./summary-adjustment.component.css']
})
export class SummaryAdjustmentComponent implements OnInit {
  classes: any;
  sessions: any;
  scps: any;//student class,payment and summary
  shf: any;//sub head fees
  summarySubHeadFees: any;
  summaryForm!: FormGroup;
  balanceForm!: FormGroup;
  paymentAdjustmentForm: FormGroup;
  isStudentClass: boolean = false;
  isStudentPayment: boolean = false;
  isSummaryAndSubHeadFees: boolean = false;
  isFreshAmount: boolean = false;
  isOldAmount: boolean = false;
  isSummarySaved: boolean = false;//default to disable the button
  classId: string = '';
  studentClassId: string = '';
  studentPaymentId: string = '';
  //totalAdjustableAmount:number=0;
  admissionType: 'fresh' | 'old' = 'fresh'; // Set based on the admission type
  negativeBalances: any[] = [];
  showLoadingIndicator: boolean = false;
  loaderUrl: string = '';
  constructor(private summaryService: SummaryService, private sf: FormBuilder, private fb: FormBuilder, private paf: FormBuilder) {
    this.loaderUrl = environment.loaderUrl;
    this.summaryService.getSessions().subscribe(res => {
      this.sessions = res;
    });

    this.summaryForm = this.sf.group({
      sessionId: ['-1'],
      rollNo: [''],
    })
    this.balanceForm = this.fb.group({
      balances: this.fb.array([]), // Initialize the balances array here
    });
    this.paymentAdjustmentForm = this.paf.group({
      StudentPaymentId: [''],
      Amount: [],
      StudentClassId: [''],
      SummaryStatus: [],
      TDate: [],
      UserId: [],
      PaymentMode: [],
      RecieptNo: [],
    })
  }

  ngOnInit(): void {

  }
  getPayments(): void {
    const sessionId = this.summaryForm.get('sessionId')?.value;
    const rollNo = this.summaryForm.get('rollNo')?.value;

    // Fetch payments for RollNo
    this.summaryService.getPaymentsForRollNo(sessionId, rollNo).subscribe({
      next: (res) => {
        this.scps = res;
        this.isStudentClass = this.scps !== undefined ? true : false;
        this.studentClassId = this.scps.StudentClassId;
        //this.scps.AdmissionType === "fresh" ? (this.isFreshAmount = true) : (this.isOldAmount = true);
        console.log('scps ',this.scps);
        this.classId = this.scps.ClassId;
        this.admissionType = this.scps.AdmissionType;
        this.admissionType =="fresh"?(this.isFreshAmount = true) : (this.isOldAmount = true);
        console.log('fresh/old ',this.isFreshAmount,':',this.isOldAmount)
        // Fetch SubHeadFees for Class and Session
        this.summaryService
          .getSubHeadFeesForClassAndSession(sessionId, this.classId)
          .subscribe({
            next: (res) => {
              this.shf = res;
              console.log('shf :', this.shf);
              this.isStudentPayment = true;
            },
            error: (err) => {
              console.error('Error fetching SubHeadFees:', err);
              // Handle SubHeadFees error (e.g., show an error message)
              this.isStudentPayment = false;
            },
          });
      },
      error: (err) => {
        console.error('Error fetching payments:', err);
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Roll No. you entered, not found",
          // footer: '<a href="#">Why do I have this issue?</a>'
        });
        // Handle getPaymentsForRollNo error (e.g., show an error message)
        this.isStudentClass = false; // Reset state if there's an error
        this.isFreshAmount = false;
        this.isOldAmount = false;
        this.isStudentPayment = false;
      },
    });
  }
  getSummaryAndSubHeadFees(): void {

    const sessionId = this.summaryForm.get('sessionId')?.value;
    const rollNo = this.summaryForm.get('rollNo')?.value;
    this.showLoadingIndicator=true;
    // Fetch payments for RollNo
    this.isStudentClass=false;
    this.isStudentPayment=false;
    this.isSummaryAndSubHeadFees=false;
    this.summaryService.getPaymentsForRollNo(sessionId, rollNo).subscribe({
      next: (res) => {
        this.scps = res;

        this.scps.AdmissionType === "fresh" ? (this.isFreshAmount = true) : (this.isOldAmount = true);
        this.classId = this.scps.ClassId;
        this.studentClassId = this.scps.StudentClassId;
        this.isStudentClass = this.scps !== undefined ? true : false;
       // console.log(this.isStudentClass, ' res ', this.scps);

        // Fetch SubHeadFees for Class and Session
        this.summaryService
          .getSummaryAndSubHeadFees(sessionId, this.classId, rollNo)
          .subscribe({
            next: (res) => {
              this.summarySubHeadFees = res;
              console.log('Summary Sub Head :', this.summarySubHeadFees);
              this.isSummaryAndSubHeadFees = this.summarySubHeadFees !== undefined ? true : false;
              this.isStudentPayment=false;
              this.showLoadingIndicator=false;
            },
            error: (err) => {
              //console.error('Error fetching Summary and SubHeadFees:', err);
              // Handle SubHeadFees error (e.g., show an error message)
              this.isSummaryAndSubHeadFees = false;
              alert('Summary Not Found');
              this.showLoadingIndicator=false;
            },
          });
      },
      error: (err) => {
        // console.error('Error fetching Class Detail:', err);
        // Handle getPaymentsForRollNo error (e.g., show an error message)
        this.isStudentClass = false; // Reset state if there's an error
        this.isFreshAmount = false;
        this.isOldAmount = false;
        alert('Student Class Not Found');
        this.showLoadingIndicator=false;

      },
    });
    this.isSummarySaved=false;
    console.log('fresh/old ',this.isFreshAmount,this.isOldAmount)
  }
  setSummaryAdjustment() {
  
      this.showLoadingIndicator = true;
      this.calculateBalances();
      console.log('negative ', this.negativeBalances);
      const adjustmentAmount = this.createSummaryAndPaymentForm();
      console.log('balances', this.balances.value);
    
      if (adjustmentAmount > 0) {
        this.saveSummaryAndPayment().then(() => {
          this.showLoadingIndicator = false;
        //  alert('Record saved');
        this.isSummaryAndSubHeadFees=false;
        }).catch((error) => {
          this.showLoadingIndicator = false;
          console.error("Error while saving record:", error);
        });
      } else {
        this.showLoadingIndicator = false;
        console.log('No adjustments to save.');
      }
    
    
  }


  calculateBalances(): void {
    this.negativeBalances = this.summarySubHeadFees.map((item: any) => {
      const amountToConsider =
        this.admissionType === 'fresh' ? parseFloat(item.FreshAmount) : parseFloat(item.OldAmount);
      const balance = amountToConsider - parseFloat(item.SummaryAmount);
      return {
        ...item,
        Balance: balance,
      };
    }).filter((item: any) => item.Balance < 0);
  }

  createSummaryAndPaymentForm(): number {
    let totalAdjustableAmount = 0;
    this.studentPaymentId = this.generateUUID();
    const balancesArray = this.balanceForm.get('balances') as FormArray;
    balancesArray.clear();
    this.negativeBalances.forEach(balance => {
      totalAdjustableAmount += balance.Balance;
      balancesArray.push(
        this.fb.group({
          SId: [balance.SId,],
          Amount: [balance.Balance],
          Status: 'adjusted',
          SummaryId: this.generateUUID(),
          StudentPaymentId: this.studentPaymentId,

        })
      );
    });
    console.log('total adjustable amount ', totalAdjustableAmount);
    totalAdjustableAmount=Math.abs(totalAdjustableAmount)//removing the negative sign
    this.paymentAdjustmentForm.setValue({
      StudentPaymentId: this.studentPaymentId,
      Amount: totalAdjustableAmount,
      StudentClassId: this.studentClassId,
      SummaryStatus: '0',
      TDate: new Date(),
      UserId: '4',
      PaymentMode: 'adjust',
      RecieptNo: '-',
    });
    if (totalAdjustableAmount > 0) {
      this.isSummarySaved = false;//enabling summary save button
    }
    return totalAdjustableAmount;
  }
  get balances(): FormArray {
    return this.balanceForm.get('balances') as FormArray;
  }
  saveSummaryAndPayment(): Promise<void> {
    return new Promise((resolve, reject) => {
      const uuid = this.generateUUID();
      this.summaryService.postSummary(this.balances.value).subscribe({
        next: (res) => {
          console.log("Summary Response : ", res);
          this.summaryService.postPayment(this.paymentAdjustmentForm.value).subscribe({
            next: (res) => {
              console.log("Payment Response : ", res);
              this.isSummarySaved = true;
              resolve(); // Mark the operation as completed
            },
            error: (err) => {
              console.error("Error in Payment Post:", err);
              reject(err); // Mark the operation as failed
            }
          });
        },
        error: (err) => {
          console.error("Error in Summary Post:", err);
          reject(err); // Mark the operation as failed
        }
      });
    });
  }
  
/*
  saveSummaryAndPayment() {
    const uuid = this.generateUUID();
    this.showLoadingIndicator=true;
    this.summaryService.postSummary(this.balances.value).subscribe({
      next: res => {
        console.log("Summary Response : ", res);
        this.summaryService.postPayment(this.paymentAdjustmentForm.value).subscribe({
          next: res => console.log("Payment Response : ", res),
          error: err => console.error("Error in Payment Post:", err)
          
        });
        this.isSummarySaved=true;
        this.showLoadingIndicator=false;
      },
      error: err => console.error("Error in Summary Post:", err)
      
    });
    this.showLoadingIndicator=false;
  }*/
  generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}
