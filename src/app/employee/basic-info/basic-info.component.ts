import { Component, Inject, OnInit, Optional} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, FormBuilder, FormArray, Validators, AbstractControl } from '@angular/forms';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import Swal from 'sweetalert2';
import { BasicService } from '../basic.service';
import {Basic} from '../../model/entity/basic';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-basic-info',
  templateUrl: './basic-info.component.html',
  styleUrls: ['./basic-info.component.css']
})
export class BasicInfoComponent implements OnInit {
  constructor(private fb: FormBuilder,private basicService:BasicService,private route:ActivatedRoute,
    public dialog: MatDialog,
    public dialogRef: MatDialogRef<BasicInfoComponent>,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any
    ) { 
    
    var dt=new Date();
    this.datePickerConfig=Object.assign({},
      {
        containerClass:'theme-dark-blue',
        showWeekNumbers:false,
        minDate:new Date(dt.getDate()-20),
        maxDate:new Date(),
        dateInputFormat:'DD-MM-YYYY',
      });
    this.basicForm.controls['dors'].setValue(new Date());
  }
  datePickerConfig?:Partial<BsDatepickerConfig>;
  basicForm=this.fb.group({
   id:[],
   dors:[''],
   designation:[''],
   department:[''],
   salaryHead:[''],
   ppfType:[''],
   grade:[''],
   basicPay:[''],
   da:[''],
   hra:[''],
   ma:[''],
   cpf:[''],
   epf:[''],
   sa:[''],
   gslis:[''],
   lic:[''],
   tds:[''],
   creatorId:[]
   } 
 );
 basic:any;
 button?:string;
 title?:string;
 selectedId?:any;
 selectedName?:string;
 get details() {
  return this.basicForm.get('details') as FormArray;
}
  ngOnInit(): void {
   // this.selectedId=this.route.snapshot.params['id'];
   this.selectedId=this.dialogData['id'];
    this.selectedName=this.dialogData['empName'];
    this.button="Save";
    //console.log(this.selectedId);
    this.basicForm.controls['creatorId'].setValue(this.selectedId);
     this.refreshList();
     
     //console.log('data..',this.dialogData);
  }
  onSubmit():void{
   // console.log(this.basicForm.value);
      this.saveBasic();
  }
  saveBasic():void{
    if(this.basicForm.controls['id'].value==="" || this.basicForm.controls['id'].value===null){
    this.basicService.postBasic(this.basicForm.value).subscribe((res)=>{
      //this.resetForm(form);
    this.refreshList();
        Swal.fire({
        title: 'Saved!',
        text: 'Record Saved Successfully',
        icon: 'success',
        confirmButtonText: 'Ok'
        })
       this.dialogRef.close();
    });
    }
    else{
      this.basicService.putBasic(this.basicForm.value).subscribe((res)=>{
        this.basicForm.reset();
        this.refreshList();
          Swal.fire({
          title: 'Updated!',
          text: 'Record Updated Successfully',
          icon: 'success',
          confirmButtonText: 'Ok'
          });
      });
      this.dialogRef.close();
    }
  }

  refreshList(){
    this.basicService.getBasic(this.selectedId).subscribe((res)=>{
    // this.basicService.basic=res as Basic[];
      this.basic=res;
      this.title="Create Basic for "+this.selectedName;
      this.button="Save";
    })
  }
  gotoTop(){
    window.scroll({
      top:120,
      left:0,
      behavior:'smooth'
    });
  }  
  edit(bas:Basic)
  {
    this.basicForm.patchValue({
      id:bas.id,
      dors:new Date(bas.dors),
      designation:bas.designation,
      department:bas.department,
      salaryHead:bas.salaryHead,
      ppfType:bas.ppfType,
      grade:bas.grade,
      basicPay:bas.basicPay,
      da:bas.da,
      hra:bas.hra,
      ma:bas.ma,
      cpf:bas.cpf,
      epf:bas.epf,
      sa:bas.sa,
      gslis:bas.gslis,
      lic:bas.lic,
      tds:bas.tds,
      creatorId:bas.creatorId
    })
    this.button="Update";
    this.title="Edit basic for "+this.selectedName;
    this.gotoTop();
   // console.log(bas);
  }  
delete(id:string)
{
  if(confirm('Are you sure to delete this record?')==true){
    this.basicService.deleteBasic(id).subscribe((res)=>{
     // this.resetForm(form);
      this.refreshList();
     // alert('record deleted successfully'); 
    });
  }
}

closeDialog() { this.dialogRef.close({ event: 'close', data: 'this.fromDialog' }); }
  
}
