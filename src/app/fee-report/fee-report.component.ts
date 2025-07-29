import { Component, OnInit } from '@angular/core';
import { NgForm, FormBuilder, FormArray, FormControl, FormGroup } from '@angular/forms';
import { FeeService } from './fee.service';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { UserIds } from '../model/enum/users';
import { environment } from 'src/environments/environment';
@Component({
  selector: 'app-fee-report',
  templateUrl: './fee-report.component.html',
  styleUrls: ['./fee-report.component.css']
})

export class FeeReportComponent implements OnInit {

  classes: any;
  sessions: any;
  report: any;
  selectedClassIds: string[] = [];
  selectedClassNames: string[] = [];
  selectedSessionName?: string;
  totalAmountReceived: number = 0;
  userId?: string;
  button?: string;
  isTotal: boolean = false;
  isAccountWise: boolean = false;
  isHeadWise: boolean = false;
  isClassCategoryHeadWise = false;
  headsAmount: any;
  transposed: any;
  total: number = 0;
  managementTotal: number = 0;
  ugTotal: number = 0;
  pgTotal: number = 0;
  feeForm: FormGroup;
  schemeHead?: string;
  showLoadingIndicator: boolean = false;
  isGenerated: boolean = false;
  loaderUrl: string;
  isReadOnly: boolean = false;
  constructor(private feeService: FeeService, private fb: FormBuilder) {
    this.loaderUrl = environment.loaderUrl;
    this.feeForm = this.fb.group({
      // classIds: FormArray,
      classIds: this.fb.array([]),
      selectedClassIds: this.fb.array([]),
      sessionId: ['-1'],
      userId: ['-1'],
      startDate: [],
      endDate: [],
      selectAll: [false],
      category: ['-1'],
      paymentMode: ['-1'],
      dateType: ['tdate'],//setting default
    });
    var dt = new Date();
    this.datePickerConfig = Object.assign({},
      {
        containerClass: 'theme-dark-blue',
        showWeekNumbers: false,
        minDate: new Date(dt.getDay() - 20880),
        maxDate: new Date(),
        dateInputFormat: 'DD-MM-YYYY',
      });
    this.feeForm.controls['startDate'].setValue(new Date());
    var dt = new Date();
    this.datePickerConfig = Object.assign({},
      {
        containerClass: 'theme-dark-blue',
        showWeekNumbers: false,
        minDate: new Date(dt.getDay() - 280),
        maxDate: new Date(),
        dateInputFormat: 'DD-MM-YYYY',
      });
    this.feeForm.controls['endDate'].setValue(new Date());
  }

  datePickerConfig?: Partial<BsDatepickerConfig>;


  ngOnInit(): void {
    this.refreshList();

  }
  refreshList() {
    //  this.showLoadingIndicator = true;

    this.isGenerated = true;

    this.button = "Generate"
    this.feeService.getClasses().subscribe((res: any) => {
      this.classes = res;
      this.initializeForm();
    })
    this.feeService.getSessions().subscribe((res: any) => {
      this.sessions = res;
      this.feeForm.get('sessionId')?.valueChanges.subscribe(sessionId => {
        const selectedSession = this.sessions.find((session: any) => session.sessionId === sessionId);
        this.selectedSessionName = selectedSession ? selectedSession.sessionName : "";
      });
    })
  }

  initializeForm() {
    //const formArray = this.fb.array([]);
    const formArray = this.feeForm.get('classIds') as FormArray;

    this.classes.forEach((item: any) => {
      formArray.push(this.fb.group({
        classId: item.classId,
        className: item.className,
        isChecked: this.fb.control(item.isChecked === 'true'),
        rank: item.rank,
        scheme: item.scheme,
        category: item.category,//ug/pg
      }));
    });
    this.feeForm.setControl('classIds', formArray); //this.feeForm.addControl('classIds', formArray);//both are same
  }
  onSubmit(): void {
    this.setBooleans();

    this.showLoadingIndicator = true;
    this.feeService.getClassesFee(this.feeForm.value).subscribe((res: any) => {
      if (res.length > 0)
        this.totalAmountReceived = res[0].total;
      //      console.log('response ', res)
      this.isTotal = true;
      this.showLoadingIndicator = false;
    });

  }
  getAccountWiseFee(): void {
    this.setBooleans();
    this.showLoadingIndicator = true;

    const feeFormValue = this.feeForm.value;
    //console.log(feeFormValue);

    this.feeService.getClassesFeeAccountWise(feeFormValue).subscribe({
      next: (res: any) => {
        this.showLoadingIndicator = false;
        console.log(res)
        if (Array.isArray(res) && res.length > 0) {
          this.isTotal = false;
          this.isHeadWise = false;
          this.isAccountWise = true;

          this.headsAmount = res;
          this.transposeArray();
          this.getTotal();
        }
      },
      error: (err) => {
        this.showLoadingIndicator = false;
        console.error('Error fetching fee data:', err);
        alert('Error fetching fee data:' + err);
      }
    });
  }

  getHeadWiseFee(): void {
    this.setBooleans();
    this.showLoadingIndicator = true;
    this.feeService.getClassesFeeHeadWise(this.feeForm.value).subscribe((res: any) => {
      if (res.length > 0)
        console.log('response :', res)
      this.isHeadWise = true;
      this.isAccountWise = false;
      this.isTotal = false;
      this.headsAmount = res;
      //this.transposed = this.transposeArray(res);
      this.transposeArray();
      //console.log('transpose :', this.transposed);
      this.getTotal();
      this.showLoadingIndicator = false;



    });
  }
  /* for transpose starts here */
  transposeArray() {
    this.transposed = [
      { property: 'head', value: this.headsAmount.map((item: any) => item.head) },
      { property: 'amount', value: this.headsAmount.map((item: any) => item.amount) }
    ]
    //console.log('transposed ',this.transposed);
  }
  /* for transpose ends here */

  getClassCategoryHeadWiseFee(): void {
    this.setBooleans();

    this.showLoadingIndicator = true;
    this.feeService.getClassCategoryHeadWiseFee(this.feeForm.value).subscribe((res: any) => {
      if (res.length > 0)
        // console.log('response :', res)
        //  this.isHeadWise = true;
        //this.isAccountWise = false;
        this.isClassCategoryHeadWise = true;
      this.isTotal = false;
      this.headsAmount = res;
      // this.transposed = this.transposeArray(res);
      // this.transposeArray();
      // console.log('transpose :', this.transposed);
      this.getTotalUgPgManagement();
      this.showLoadingIndicator = false;



    });
  }

  toggleSelectAll() {
    const selectAllControl = this.feeForm.get('selectAll');
    if (selectAllControl?.value === true) {
      this.schemeHead = 'Self Finance'
    }
    else {
      this.schemeHead = "Grant in Aid";
    }

    const checkboxesArray = this.feeForm.get('classIds') as FormArray;
    // console.log('checkbox array', checkboxesArray);
    checkboxesArray.controls.forEach(checkbox => {
      const scheme = checkbox.get('scheme')?.value.toLowerCase();
      if (scheme === 'self') {
        checkbox.get('isChecked')?.setValue(selectAllControl?.value);

      } else {
        checkbox.get('isChecked')?.setValue(!selectAllControl?.value);

      }
    });
    this.getSelectedClassIds();
  }
  selectCheckBoxes(event: Event) {
    const selectedValue = (event.target as HTMLSelectElement).value;
    if (selectedValue !== "-1") {
      this.isReadOnly = true;
    } else {
      this.isReadOnly = false;
    }
    const comboCategory = this.feeForm.get('category')?.value;
    const checkboxesArray = this.feeForm.get('classIds') as FormArray;
    //deselecting all checkboxes
    checkboxesArray.controls.forEach(checkbox => {
      checkbox.get('isChecked')?.setValue(false);

    });
    if (comboCategory === 'ug') {
      this.schemeHead = "All Under Graduate"
      checkboxesArray.controls.forEach(checkbox => {
        const category = checkbox.get('category')?.value.toLowerCase();
        if (category === 'ug') {
          checkbox.get('isChecked')?.setValue(true);
        }

      });
    }

    else if (comboCategory === 'pg') {
      this.schemeHead = "All Post Graduate"
      checkboxesArray.controls.forEach(checkbox => {
        const category = checkbox.get('category')?.value.toLowerCase();
        if (category === 'pg') {
          checkbox.get('isChecked')?.setValue(true);
        }
      });
    }
    //Under Graduate Grant in Aid
    else if (comboCategory === 'uggia') {
      this.schemeHead = "Under Graduate Grant In Aid"
      checkboxesArray.controls.forEach(checkbox => {
        const category = checkbox.get('category')?.value.toLowerCase();
        const scheme = checkbox.get('scheme')?.value.toLowerCase();
        if (category === 'ug' && scheme === 'gia') {
          checkbox.get('isChecked')?.setValue(true);
        }
      });
    } else if (comboCategory === 'ugsf') {
      this.schemeHead = "Under Graduate Self Finance"
      checkboxesArray.controls.forEach(checkbox => {
        const category = checkbox.get('category')?.value.toLowerCase();
        const scheme = checkbox.get('scheme')?.value.toLowerCase();
        if (category === 'ug' && scheme === 'self') {
          checkbox.get('isChecked')?.setValue(true);
        }
      });
    } else if (comboCategory === 'pgsf') {
      this.schemeHead = "Post Graduate Self Finance"
      checkboxesArray.controls.forEach(checkbox => {
        const category = checkbox.get('category')?.value.toLowerCase();
        const scheme = checkbox.get('scheme')?.value.toLowerCase();
        if (category === 'pg' && scheme === 'self') {
          checkbox.get('isChecked')?.setValue(true);
        }
      });
    } else if (comboCategory === 'all') {
      checkboxesArray.controls.forEach(checkbox => {
        this.schemeHead = "All Classes"
        checkbox.get('isChecked')?.setValue(true);
      });
    }
    else {
      checkboxesArray.controls.forEach(checkbox => {
        checkbox.get('isChecked')?.setValue(false);
        checkbox.enable();
      });
      //this.schemeHead = "All Classes"
      this.selectedClassNames.splice(0)
    }

    // this.feeForm.get('classIds')
    this.getSelectedClassIds();

  }
  disableClassCheckBoxSelection() {
    const classIdsArray = this.feeForm.get('classIds') as FormArray;
    classIdsArray.controls.forEach(control => control.disable());
  }
  setBooleans() {
    this.isAccountWise = this.isHeadWise = this.isClassCategoryHeadWise = false;
    //this.getSelectedClassIds();
  }

  getSelectedClassIds() {
    this.setBooleans();
    //this will filter selected classIds 
    this.selectedClassIds = this.feeForm.value.classIds
      .filter((checkbox: any) => checkbox.isChecked)
      .map((checkbox: any) => checkbox.classId);

    // console.log('Selected classIds:', this.selectedClassIds);


    const selectedClassIdsArray = this.feeForm.get('selectedClassIds') as FormArray;

    // Clear existing values
    selectedClassIdsArray.clear();
    this.selectedClassIds.forEach((classId: any) => {
      selectedClassIdsArray.push(this.fb.control(classId));
    });
    this.feeForm.addControl('selectedClassIds', selectedClassIdsArray);

    //console.log('selected class ids ',this.feeForm.get('selectedClassIds')?.value.length);


  }
  onCheckChange(classId: string, className: string, event: Event) {
    // console.log(className);
    const isChecked = (event.target as HTMLInputElement).checked;
    if (isChecked) {
      // Add classId and className if checkbox is checked
      this.selectedClassIds.push(classId);
      this.selectedClassNames.push(className);
    } else {
      // Remove classId if checkbox is unchecked
      const index = this.selectedClassIds.indexOf(classId);
      if (index > -1) {
        this.selectedClassIds.splice(index, 1);
      }
      const index1 = this.selectedClassNames.indexOf(className);
      if (index1 > -1) {
        this.selectedClassNames.splice(index1, 1);
      }
    }
    //console.log('Selected Class IDs:', this.selectedClassIds);
    this.getSelectedClassIds();
    //console.log(this.selectedClassNames)
    this.schemeHead = this.selectedClassNames.toString();
  }
  getTotal() {
    this.total = 0;
    for (var i = 0; i < this.headsAmount.length; i++) {
      this.total += parseFloat(this.headsAmount[i].amount);
    }
  }
  getTotalUgPgManagement() {
    this.total = 0;
    this.managementTotal = 0;
    this.ugTotal = 0;
    this.pgTotal = 0;
    for (var i = 0; i < this.headsAmount.length; i++) {
      this.total += parseFloat(this.headsAmount[i].amount);
      this.managementTotal += parseFloat(this.headsAmount[i].management);
      this.ugTotal += parseFloat(this.headsAmount[i].ug);
      this.pgTotal += parseFloat(this.headsAmount[i].pg);
    }
  }
  onPrint(divName: any): void {
    const printContents = document.getElementById(divName)?.innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContents !== undefined ? printContents : 'unable to get data to print';
    window.print();
    document.body.innerHTML = originalContents;
  }
  getUserDisplayName(): string {
    const userId = this.feeForm.get('userId')?.value;

    switch (userId) {
      case UserIds.RakeshKumar:
        return 'Rakesh Kumar';
      case UserIds.JaswantHanda:
        return 'Jaswant Handa';
      case UserIds.Dhansham:
        return 'Dhansham';
      case UserIds.All:
        return 'All';
      default:
        return '';
    }
  }
  getSessionDisplayName(): string {
    const sessionId = this.feeForm.get('sessionId')?.value;
    if (sessionId === '-1')
      return 'All'
    else {
      return this.selectedSessionName == undefined ? '%' : this.selectedSessionName;
    }
  }
  getPaymentModeDisplayName(): string {
    const paymentMode = this.feeForm.get('paymentMode')?.value;
    if (paymentMode === '-1')
      return 'All'
    else {
      return paymentMode;
    }
  }
}
