export interface FD
{
    id:number;
    empId:number;
    dated:Date;
    bankName: string;
    fdrNo:string;
    roi:number;
    startDate:Date;
    fdrAmount: number;
    endDate:Date;
    duration:number;
    maturityAmount:number;
    interestEarned:number;
    closingDate:Date;
    actualMaturityAmount:number;
    actualInterestEarned:number;
    status:string;
    remarks:string;
}