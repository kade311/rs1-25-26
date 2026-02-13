using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Identity.Client;
using RS1_2024_25.API.Data;
using System.Runtime.CompilerServices;

namespace RS1_2024_25.API.Endpoints.LookupsEndpoints
{
    [ApiController]
    [Route("api/[controller]")]
    public class AcademicYearController : ControllerBase
    {
        private readonly ApplicationDbContext _db;

        public AcademicYearController(ApplicationDbContext db)
        {
            _db = db;
        }

        [HttpGet("lookup")]
        public async Task<ActionResult> GetAcademicYears()
        {
            var data = await _db.AcademicYears.OrderByDescending(x => x.StartDate).Select(x => new AcademicYearsDTO
            {
                Id = x.ID,
                Name = x.Description
            }).ToListAsync();
            return Ok(data);
        }

        public class AcademicYearsDTO()
        {
            public required int Id { get; set; }
            public required string Name { get; set; }
        }
    }
}
