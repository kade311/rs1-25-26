import { Component, OnInit, viewChild } from '@angular/core';
import { ActivatedRoute,Router } from '@angular/router';
import { SemesterService, SemesterDTO } from '../../../../endpoints/semester-endpoints/semester-controller.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { RouterLinkActive } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime,distinctUntilChanged,map } from 'rxjs';
import { ViewChild } from '@angular/core';

@Component({
  selector: 'app-student-semesters',
  standalone: false,

  templateUrl: './student-semesters.component.html',
  styleUrl: './student-semesters.component.css'
})
export class StudentSemestersComponent implements OnInit{
  studentId!:number;
  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = ['studyYear', 'academicYear', 'enrollmentDate', 'tuitionFee', 'status', 'actions'];
  currentFilter:string = 'svi';

  searchSubject = new Subject<string>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  totalItems = 0;
  pageSize = 5;
  pageNumber = 1;

  constructor(
    private route: ActivatedRoute,
    private semesterService: SemesterService,
    private router: Router
  ){}




  ngOnInit(): void {
      this.studentId = Number(this.route.snapshot.paramMap.get('id'));

      this.searchStudents();
      this.loadSemesters();

  }

  searchStudents():void{
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      map(v=>v.toLocaleLowerCase())
    ).subscribe(v => {
      const query = v.length > 3 || v.length === 0 ? v : '';
      this.loadSemesters(query)
    });
  }

  onSearch(event: any){
    this.searchSubject.next(event.target.value);
  }

  onPageChange(event:any){
    this.pageNumber = event.pageIndex +1;
    this.pageSize = event.pageSize;
    this.loadSemesters();
  }

  loadSemesters(q:string=''):void{
    this.semesterService.SemesterGetAll(this.studentId, this.currentFilter, q, this.pageNumber, this.pageSize).subscribe(
      res => {
        this.dataSource.data = res.data;
        this.totalItems = res.totalItems;
      }
    )
  }

  deleteSemester(semesterId:number){
    if(confirm("potvrdite brisanje semestra")){
      this.semesterService.SemesterDelete(semesterId).subscribe(
        () => {
          this.loadSemesters()
        }
      )
    }
  }

  restoreSemester(semesterId:number){
    if(confirm("potvrdite brisanje semestra")){
      this.semesterService.SemesterRestore(semesterId).subscribe(
        () => {
          this.loadSemesters()
        }
      )
    }
  }

}
