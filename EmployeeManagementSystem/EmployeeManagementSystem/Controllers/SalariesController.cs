using ClosedXML.Excel;
using EmployeeManagementSystem.Data;
using EmployeeManagementSystem.Models;
using iTextSharp.text.pdf;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

using ClosedXML.Excel;
using iTextSharp.text;
using iTextSharp.text.pdf;
using System.IO;

namespace EmployeeManagementSystem.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class SalariesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public SalariesController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/Salaries
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Salary>>> GetSalaries()
        {
            return await _context.Salaries
                                 .Include(s => s.Employee)
                                 .ThenInclude(s => s.Department)
                                 .ToListAsync();
        }

        // GET: api/Salaries/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Salary>> GetSalary(int id)
        {
            var salary = await _context.Salaries
                                       .Include(s => s.Employee)
                                       .FirstOrDefaultAsync(s => s.SalaryId == id);

            if (salary == null)
            {
                return NotFound();
            }

            return salary;
        }

        // POST: api/Salaries
        [HttpPost]
        public async Task<ActionResult<Salary>> PostSalary(Salary salary)
        {
            _context.Salaries.Add(salary);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetSalary), new { id = salary.SalaryId }, salary);
        }

        // PUT: api/Salaries/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutSalary(int id, Salary salary)
        {
            if (id != salary.SalaryId)
            {
                return BadRequest();
            }

            _context.Entry(salary).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Salaries.Any(s => s.SalaryId == id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        // DELETE: api/Salaries/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSalary(int id)
        {
            var salary = await _context.Salaries.FindAsync(id);
            if (salary == null)
            {
                return NotFound();
            }

            _context.Salaries.Remove(salary);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("export/excel")]
        public IActionResult ExportToExcel()
        {
            using (var workbook = new XLWorkbook())
            {
                var worksheet = workbook.Worksheets.Add("Salaries");
                worksheet.Cell(1, 1).Value = "ID";
                worksheet.Cell(1, 2).Value = "Employee ID";
                worksheet.Cell(1, 3).Value = "Employee Name";
                worksheet.Cell(1, 4).Value = "Basic Salary";
                worksheet.Cell(1, 5).Value = "Allowances";
                worksheet.Cell(1, 6).Value = "Deductions";
                worksheet.Cell(1, 7).Value = "Net Salary";
                worksheet.Cell(1, 8).Value = "Date";

                var salaries = _context.Salaries.Include(s => s.Employee).ToList();
                for (int i = 0; i < salaries.Count; i++)
                {
                    worksheet.Cell(i + 2, 1).Value = salaries[i].SalaryId;
                    worksheet.Cell(i + 2, 2).Value = salaries[i].Employee?.EmployeeId;
                    worksheet.Cell(i + 2, 2).Value = salaries[i].Employee?.Name;
                    worksheet.Cell(i + 2, 3).Value = salaries[i].BasicSalary;
                    worksheet.Cell(i + 2, 4).Value = salaries[i].Allowances;
                    worksheet.Cell(i + 2, 5).Value = salaries[i].Deductions;
                    worksheet.Cell(i + 2, 6).Value = salaries[i].NetSalary;
                    worksheet.Cell(i + 2, 7).Value = salaries[i].EffectiveFrom.ToShortDateString();
                }

                using (var stream = new MemoryStream())
                {
                    workbook.SaveAs(stream);
                    var content = stream.ToArray();
                    return File(content,
                                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                "Salaries.xlsx");
                }
            }
        }

        [HttpGet("export/pdf")]
        public IActionResult ExportToPdf()
        {
            using (var stream = new MemoryStream())
            {
                Document doc = new Document();
                PdfWriter.GetInstance(doc, stream).CloseStream = false;
                doc.Open();

                doc.Add(new Paragraph("Salary Records"));
                doc.Add(new Paragraph(" "));

                var table = new PdfPTable(8);
                table.AddCell("ID");
                table.AddCell("Employee ID");
                table.AddCell("Employee");
                table.AddCell("Basic Salary");
                table.AddCell("Allowances");
                table.AddCell("Deductions");
                table.AddCell("Net Salary");
                table.AddCell("Date");

                var salaries = _context.Salaries.Include(s => s.Employee).ToList();
                foreach (var sal in salaries)
                {
                    table.AddCell(sal.SalaryId.ToString());
                    table.AddCell(sal.Employee?.EmployeeId.ToString() ?? "");
                    table.AddCell(sal.Employee?.Name ?? "");
                    table.AddCell(sal.BasicSalary.ToString("F2"));
                    table.AddCell(sal.Allowances.ToString("F2"));
                    table.AddCell(sal.Deductions.ToString("F2"));
                    table.AddCell(sal.NetSalary.ToString("F2"));
                    table.AddCell(sal.EffectiveFrom.ToShortDateString() ?? "N/A"); 
                }

                doc.Add(table);
                doc.Close();

                var content = stream.ToArray();
                return File(content, "application/pdf", "Salaries.pdf");
            }
        }
    }
}