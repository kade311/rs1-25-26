using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using RS1_2024_25.API.Data.Models.TenantSpecificTables.Modul2_Basic;
using RS1_2024_25.API.Data;
using Microsoft.EntityFrameworkCore;
using RS1_2024_25.API.Data.Models.TenantSpecificTables.Modul1_Auth;
using RS1_2024_25.API.Services;

namespace RS1_2024_25.API.Endpoints.SemesterEndpoints
{
    [Route("api/[controller]")]
    [ApiController]
    public class SemesterController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public SemesterController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpPost("{studentId}/semesters")]
        public async Task<ActionResult<Semester>> SaveSemester(int studentId, [FromBody] SemesterDTO request) 
        {

            var vecUpisan = await _context.Semesters.AnyAsync(s=>s.StudentId == studentId && s.AcademicYearId == request.AcademicYearId && s.IsDeleted == false);

            if(vecUpisan)
            {
                return BadRequest("student vec upisan u ovo ak god");
            }

            var semester = new Semester
            {
                StudentId = studentId,
                AcademicYearId = request.AcademicYearId,
                StudyYear = request.StudyYear,
                EnrollmentDate = request.EnrollmentDate,
                IsDeleted = false
            };

            var renewalCount = await _context.Semesters.CountAsync(s => s.StudentId == studentId && s.StudyYear == semester.StudyYear && !s.IsDeleted);

            var authInfo = MyAuthServiceHelper.GetAuthInfoFromRequest(_context, HttpContext.RequestServices.GetService<IHttpContextAccessor>()!);


            semester.RecordedById = authInfo.UserId;

            if(renewalCount == 0)
            {
                semester.IsRenewal = false;
                semester.TuitionFee = 1800;
            }
            else
            {
                semester.IsRenewal= true;
                semester.TuitionFee = (renewalCount == 1) ? 400 : 500;
            }

            _context.Add(semester);
            await _context.SaveChangesAsync();
            return Ok(semester.SemesterId);
            
        }

        [HttpGet("{studentId}/semesters")]
        public async Task<ActionResult> GetSemesterByStudentId(int studentId, [FromQuery] string? filter, [FromQuery] string? q, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 5)
        {
            var query = _context.Semesters.Include(x=>x.AcademicYear).Where(s=>s.StudentId==studentId).AsQueryable();

            if(filter == "izbrisani")
            {
                query = query.Where(s => s.IsDeleted == true);
            }
            else if(filter == "aktivni")
            {
                query = query.Where(s => s.IsDeleted == false);
            }

            if(!string.IsNullOrEmpty(q))
            {
                query = query.Where(s => s.AcademicYear != null && s.AcademicYear.Description.Contains(q));
            }

            var totalItems = await query.CountAsync();

            var data = await query
                .Skip((pageNumber-1) * pageSize)
                .Take(pageSize)
                .Select(s => new
                {
                    s.SemesterId,
                    s.StudentId,
                    s.StudyYear,
                    EnrollmentDate = s.EnrollmentDate.ToString("dd.MM.yyyy"),
                    s.TuitionFee,
                    s.IsRenewal,
                    AcademicYearDescription = s.AcademicYear != null ? s.AcademicYear.Description : "N/A",
                    s.IsDeleted
                }).ToListAsync();

            return Ok(new { data = data, totalItems = totalItems});
        }

        [HttpPut("{semesterId}/delete")]
        public async Task<ActionResult> DeleteSemester(int semesterId)
        {
            var result = await _context.Semesters.FindAsync(semesterId);
            if (result == null)
            {
                return NotFound();
            }
            result.IsDeleted = true;
            await _context.SaveChangesAsync();
            return Ok();
        }

        [HttpPut("{semesterId}/restore")]
        public async Task<ActionResult> RestoreSemester(int semesterId)
        {
            var result = await _context.Semesters.FindAsync(semesterId);
            if (result == null)
            {
                return NotFound();
            }
            result.IsDeleted = false;
            await _context.SaveChangesAsync();
            return Ok();
        }

        public class SemesterDTO
        {
            public int? id { get; set; }
            public int AcademicYearId { get; set; }
            public int StudyYear {  get; set; }
            public DateTime EnrollmentDate { get; set; }
        }
    }
}
