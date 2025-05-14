import { Component, OnInit , Optional,Inject} from '@angular/core';
import { ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormGroup, FormBuilder} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
//import { MemberService } from '../_services/member.service';
import { environment } from 'src/environments/environment';
import {  FormControl } from '@angular/forms';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';


@Component({
  selector: 'app-attachment',
  templateUrl: './attachment.component.html',
  styleUrls: ['./attachment.component.css']
})
export class AttachmentComponent implements OnInit {

  @ViewChild('UploadFileInput', { static: false }) uploadFileInput?: ElementRef;
  fileName: string = '';
  fileInputLabel?: string;
  fileUploadedMessage: string = '';
  selectedId: number = -1;
  selectedName:string='Name';
  advertisement: any;
  picURL = environment.picURL;
  fileUploadForm: FormGroup;
  isLoader: boolean = false;
  readonly loaderURL=environment.loaderUrl;
  readonly baseURL = environment.baseUrl;
  //readonly advertiseImagePath=environment.advertiseImagePath;
  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    public dialogRef: MatDialogRef<AttachmentComponent>,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any
    )
  {
    this.fileUploadForm = this.formBuilder.group({
      uploadedImage: [''],
      id: ['']
    });
  }

  ngOnInit(): void {
   
    this.selectedId=this.dialogData['empId'];
    this.selectedName=this.dialogData['empName'];
    //console.log(this.selectedId,' : ',this.selectedName)
  }

  refreshList() {
   
    // Call your service method here to get data
  }

  onFileSelect(event: any) {
   // console.log('file select',event);
    this.fileUploadedMessage="";
    const file = event.target.files[0];
    this.fileInputLabel = file.name;
    this.fileUploadForm.get('uploadedImage')?.setValue(file);
  }

  onFormSubmit() {
    
    if (!this.fileUploadForm.get('uploadedImage')?.value) {
      alert('Please select a file to upload!');
      return;
    }
    this.isLoader=true;
    //this.selectedId = 1;
    const formData = new FormData();
    if (this.fileUploadForm.controls['uploadedImage'].value) {
      this.fileName = this.fileUploadForm.controls['uploadedImage'].value.name;
      formData.append('uploadedImage', this.fileUploadForm.controls['uploadedImage'].value);
      formData.append('id', this.selectedId.toString());
    }

    this.http.post<any>(this.baseURL + '/upload', formData).subscribe(response => {
      if (response.statusCode === 200) {
        if (this.uploadFileInput) {
          this.uploadFileInput.nativeElement.value = "";
          this.fileInputLabel = undefined;
          this.fileUploadedMessage = response.status;
          this.refreshList();
        
          this.gotoTop();
          this.isLoader=false;
         // console.log('file uploaded : ',response);
          this.closeDialog();
        }
      }
    }, error => {
      console.log("Error:", error);
      alert(error.statusText);
      this.isLoader=false;
    });
  }
  gotoTop() {
    window.scroll({
      top: 80,
      left: 0,
      behavior: 'smooth'
    });
  }
  closeDialog() { //not working
     this.dialogRef.close({
      event: 'close',
      data: { 
        empId: this.selectedId, 
        empName: this.selectedName, 
        uploadedFileName: this.fileName,
        uploadStatus: this.fileUploadedMessage 
      }
    }); 
  }
}