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
    public class DepartmentsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DepartmentsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Departments>>> GetDepartments()
        {
            return await _context.Departments.ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Departments>> GetDepartment(int id)
        {
            var department = await _context.Departments.FindAsync(id);
            if (department == null)
            {
                return NotFound();
            }
            return Ok(department);
        }

        [HttpPost]
        public async Task<ActionResult<Departments>> PostDepartment(Departments dep)
        {
            _context.Departments.Add(dep);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetDepartment), new { id = dep.Id }, dep);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> updateDepartment(int id, Departments dep)
        {
            if (id != dep.Id)
            {
                return BadRequest();
            }

            _context.Entry(dep).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                if (!_context.Departments.Any(e => e.Id == id))
                    return NotFound();
                else
                    throw;
            }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDepartment(int id)
        {
            var dep = await _context.Departments.FindAsync(id);
            if (dep == null) { return NotFound(); }

            _context.Departments.Remove(dep);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("export/excel")]
        public IActionResult ExportToExcel()
        {
            using (var workbook = new XLWorkbook())
            {
                var worksheet = workbook.Worksheets.Add("Departments");
                worksheet.Cell(1, 1).Value = "ID";
                worksheet.Cell(1, 2).Value = "Name";
                worksheet.Cell(1, 3).Value = "Description";

                var departments = _context.Departments.ToList();
                for (int i = 0; i < departments.Count; i++)
                {
                    worksheet.Cell(i + 2, 1).Value = departments[i].Id;
                    worksheet.Cell(i + 2, 2).Value = departments[i].Name;
                    worksheet.Cell(i + 2, 3).Value = departments[i].Description;
                }

                using (var stream = new MemoryStream())
                {
                    workbook.SaveAs(stream);
                    var content = stream.ToArray();
                    return File(content,
                                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                "Departments.xlsx");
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

                doc.Add(new Paragraph("Departments List"));
                doc.Add(new Paragraph(" "));

                var table = new PdfPTable(3);
                table.AddCell("ID");
                table.AddCell("Name");
                table.AddCell("Description");

                var departments = _context.Departments.ToList();
                foreach (var dep in departments)
                {
                    table.AddCell(dep.Id.ToString());
                    table.AddCell(dep.Name);
                    table.AddCell(dep.Description);
                }

                doc.Add(table);
                doc.Close();

                var content = stream.ToArray();
                return File(content, "application/pdf", "Departments.pdf");
            }
        }

    }
}
