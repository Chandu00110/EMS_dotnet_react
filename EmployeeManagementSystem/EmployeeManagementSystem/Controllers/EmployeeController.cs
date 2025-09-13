using EmployeeManagementSystem.Data;
using EmployeeManagementSystem.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

using ClosedXML.Excel;
using iTextSharp.text;
using iTextSharp.text.pdf;
using System.IO;
using Microsoft.AspNetCore.Authorization;

namespace EmployeeManagementSystem.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class EmployeeController : ControllerBase
    {
        private readonly AppDbContext _context;

        public EmployeeController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Employee>>> GetEmployees()
        {
            return await _context.Employees
                .Include(e=>e.Department)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Employee>> GetEmployee(int id)
        {
            var employee = await _context.Employees
                .Include(e => e.Department)
                .FirstOrDefaultAsync(e => e.EmployeeId == id);
            if (employee == null)
            {
                return NotFound();
            }
            return Ok(employee);
        }

        [HttpPost]
        public async Task<ActionResult<Employee>> PostEmployee(Employee emp)
        {
            _context.Employees.Add(emp);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetEmployee), new { id = emp.EmployeeId }, emp);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> updateEmployee(int id, Employee emp)
        {
            if (id != emp.EmployeeId)
            {
                return BadRequest();
            }

            _context.Entry(emp).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                if (!_context.Employees.Any(e => e.EmployeeId == id))
                    return NotFound();
                else
                    throw;
            }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEmployee(int id)
        {
            var emp = await _context.Employees.FirstOrDefaultAsync(e => e.EmployeeId == id);
            if (emp == null) { return NotFound(); }

            _context.Employees.Remove(emp);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("export/excel")]
        public IActionResult ExportToExcel()
        {
            using (var workbook = new XLWorkbook())
            {
                var worksheet = workbook.Worksheets.Add("Employees");
                worksheet.Cell(1, 1).Value = "ID";
                worksheet.Cell(1, 2).Value = "Name";
                worksheet.Cell(1, 3).Value = "Email";
                worksheet.Cell(1, 4).Value = "Department";

                var employees = _context.Employees.Include(e => e.Department).ToList();
                for (int i = 0; i < employees.Count; i++)
                {
                    worksheet.Cell(i + 2, 1).Value = employees[i].EmployeeId;
                    worksheet.Cell(i + 2, 2).Value = employees[i].Name;
                    worksheet.Cell(i + 2, 3).Value = employees[i].Email;
                    worksheet.Cell(i + 2, 4).Value = employees[i].Department?.Name;
                }

                using (var stream = new MemoryStream())
                {
                    workbook.SaveAs(stream);
                    var content = stream.ToArray();
                    return File(content,
                                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                "Employees.xlsx");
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

                doc.Add(new Paragraph("Employee Directory"));
                doc.Add(new Paragraph(" "));

                var table = new PdfPTable(4);
                table.AddCell("ID");
                table.AddCell("Name");
                table.AddCell("Email");
                table.AddCell("Department");

                var employees = _context.Employees.Include(e => e.Department).ToList();
                foreach (var emp in employees)
                {
                    table.AddCell(emp.EmployeeId.ToString());
                    table.AddCell(emp.Name);
                    table.AddCell(emp.Email);
                    table.AddCell(emp.Department?.Name ?? "");
                }

                doc.Add(table);
                doc.Close();

                var content = stream.ToArray();
                return File(content, "application/pdf", "Employees.pdf");
            }
        }
    }
}