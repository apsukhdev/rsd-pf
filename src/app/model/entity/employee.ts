export interface Employee{
    id:string;
    empName:string;
    fatherName:string;
    aadhar:string;
    cAddress:string;
    pAddress:string;
    category:string;
    subCategory:string;
    mobile:number;
    phone:number;
    eMail:string;
    dob:Date;
    doj:Date;
    dol:Date;
    reportType:number;
    leaveCategory:number; //added on 15-04-2024
    gender:string;
    uan:string; //Universal Account Number added on 21-07-2025
}
