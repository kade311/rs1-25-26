import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SemesterDTO {
    id?: number | null;
    academicYearId: number;
    studyYear: number;
    enrollmentDate: Date | string;
}

@Injectable({
  providedIn: 'root'
})
export class SemesterService{
    private apiUrl = 'http://localhost:7000/api/Semester';
    private ayUrl = 'http://localhost:7000/api/AcademicYear';

    constructor(private http: HttpClient){}

    SemesterPostOrPut(studentId:number, request: SemesterDTO) : Observable<number>{
        return this.http.post<number>(`${this.apiUrl}/${studentId}/semesters`, request);
    }
    SemesterGetAll(studentId:number, filter:string, q:string = '',page: number = 1, size:number=5):Observable<any>{
        return this.http.get<any>(`${this.apiUrl}/${studentId}/semesters?filter=${filter}&q=${q}&pageNumber=${page}&pageSize=${size}`);
    }
    SemesterDelete(semesterId:number):Observable<any>{
        return this.http.put<any>(`${this.apiUrl}/${semesterId}/delete`,{})
    }
    SemesterRestore(semesterId:number):Observable<any>{
        return this.http.put<any>(`${this.apiUrl}/${semesterId}/restore`,{})
    }
    AcademicYearLookup():Observable<any[]>{
        return this.http.get<any[]>(`${this.ayUrl}/lookup`)
    }
}