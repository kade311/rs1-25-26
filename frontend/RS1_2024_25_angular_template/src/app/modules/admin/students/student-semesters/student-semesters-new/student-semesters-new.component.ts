import { Component, numberAttribute, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SemesterService, SemesterDTO } from '../../../../../endpoints/semester-endpoints/semester-controller.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';


@Component({
  selector: 'app-student-semesters-new',
  standalone: false,
  
  templateUrl: './student-semesters-new.component.html',
  styleUrl: './student-semesters-new.component.css'
})
export class StudentSemestersNewComponent implements OnInit {
  studentId!: number;
  semesterForm! : FormGroup;
  academicYears:any[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private semesterservice: SemesterService,
    private fb: FormBuilder
  ){}
  
  ngOnInit(): void {
      this.studentId  = Number(this.route.snapshot.paramMap.get('id'));
      this.semesterForm = this.fb.group({
        id:[0],
        academicYearId: [null, Validators.required],
        studyYear: [1, [Validators.required, Validators.pattern('^[1-4]$')]],
        enrollmentDate: [new Date().toISOString().split('T')[0],Validators.required]
      });
      this.loadAcademicYears();
  }


  addSemester():void{
    if(this.semesterForm.valid){
      this.semesterservice.SemesterPostOrPut(this.studentId, this.semesterForm.value).subscribe({
        next: () => {
          this.router.navigate(['/admin/students/semesters',this.studentId])
        },
        error: (err) => {alert("greska pri kreiranju semestra: " + (err.error || err.message))}
      })
    }
  }

  loadAcademicYears(){
    this.semesterservice.AcademicYearLookup().subscribe({
      next: (res) => {this.academicYears = res;},
      error: (err) => {console.error('Error kod lookupa: ',err)}
    })
  }

  odustani(){
    this.router.navigate(['/admin/students/semesters',this.studentId])
  }
}
