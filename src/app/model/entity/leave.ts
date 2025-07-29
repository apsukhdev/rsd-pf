
export interface Leave
{
    empId:number;
    startDate:Date;
    endDate:Date;
    casual:number;
    medical:number;
    earned:number;
    remarks:string;
    leaveCategory:number;
}