import { Role } from "./role";

export interface User {
    id: number;
    userName: string;
    userFullName:string;
    type: string;
    role: Role;
    token?: string;
}