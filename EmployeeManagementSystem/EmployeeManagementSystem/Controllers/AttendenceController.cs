using ClosedXML.Excel;
using EmployeeManagementSystem.Data;
using EmployeeManagementSystem.Models;
using iTextSharp.text.pdf;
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
    public class AttendenceController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AttendenceController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/Attendances
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Attendence>>> GetAttendances()
        {
            return await _context.Attendences
                                 .Include(a => a.Employee)
                                 .ToListAsync();
        }

        // GET: api/Attendances/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Attendence>> GetAttendance(int id)
        {
            var attendance = await _context.Attendences
                                           .Include(a => a.Employee)
                                           .FirstOrDefaultAsync(a => a.AttendanceId == id);

            if (attendance == null)
            {
                return NotFound();
            }

            return attendance;
        }

        // POST: api/Attendances
        [HttpPost]
        public async Task<ActionResult<Attendence>> PostAttendance(Attendence attendance)
        {
            _context.Attendences.Add(attendance);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetAttendance), new { id = attendance.AttendanceId }, attendance);
        }

        // PUT: api/Attendances/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutAttendance(int id, Attendence attendance)
        {
            if (id != attendance.AttendanceId)
            {
                return BadRequest();
            }

            _context.Entry(attendance).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Attendences.Any(e => e.AttendanceId == id))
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

        // DELETE: api/Attendances/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAttendance(int id)
        {
            var attendance = await _context.Attendences.FindAsync(id);
            if (attendance == null)
            {
                return NotFound();
            }

            _context.Attendences.Remove(attendance);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("export/excel")]
        public IActionResult ExportToExcel()
        {
            using (var workbook = new XLWorkbook())
            {
                var worksheet = workbook.Worksheets.Add("Attendance");
                worksheet.Cell(1, 1).Value = "ID";
                worksheet.Cell(1, 2).Value = "Employee ID";
                worksheet.Cell(1, 3).Value = "Employee Name";
                worksheet.Cell(1, 4).Value = "Date";
                worksheet.Cell(1, 5).Value = "Check In";
                worksheet.Cell(1, 6).Value = "Check Out";
                worksheet.Cell(1, 7).Value = "Status";

                var records = _context.Attendences.Include(a => a.Employee).ToList();
                for (int i = 0; i < records.Count; i++)
                {
                    worksheet.Cell(i + 2, 1).Value = records[i].AttendanceId;
                    worksheet.Cell(i + 2, 2).Value = records[i].Employee?.EmployeeId;
                    worksheet.Cell(i + 2, 3).Value = records[i].Employee?.Name;
                    worksheet.Cell(i + 2, 4).Value = records[i].Date.ToShortDateString();
                    worksheet.Cell(i + 2, 5).Value = records[i].CheckIn.HasValue ? records[i].CheckIn.Value.ToString(@"hh\:mm") : "N/A";
                    worksheet.Cell(i + 2, 6).Value = records[i].CheckOut.HasValue ? records[i].CheckOut.Value.ToString(@"hh\:mm") : "N/A";
                    worksheet.Cell(i + 2, 7).Value = records[i].IsPresent;
                }

                using (var stream = new MemoryStream())
                {
                    workbook.SaveAs(stream);
                    var content = stream.ToArray();
                    return File(content,
                                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                "Attendance.xlsx");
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

                doc.Add(new Paragraph("Attendance Records"));
                doc.Add(new Paragraph(" "));

                var table = new PdfPTable(7);
                table.AddCell("ID");
                table.AddCell("Employee Id");
                table.AddCell("Employee Name");
                table.AddCell("Date");
                table.AddCell("Check In");
                table.AddCell("Check Out");
                table.AddCell("Status");

                var records = _context.Attendences.Include(a => a.Employee).ToList();
                foreach (var rec in records)
                {
                    table.AddCell(rec.AttendanceId.ToString());
                    table.AddCell(rec.Employee?.EmployeeId.ToString() ?? "");
                    table.AddCell(rec.Employee?.Name ?? "");
                    table.AddCell(rec.Date.ToShortDateString());
                    table.AddCell(rec.CheckIn.HasValue ? rec.CheckIn.Value.ToString(@"hh\:mm") : "N?A");
                    table.AddCell(rec.CheckOut.HasValue ? rec.CheckOut.Value.ToString(@"hh\:mm") : "N/A");
                    table.AddCell(rec.IsPresent ? "Present" : "Absent");
                }

                doc.Add(table);
                doc.Close();

                var content = stream.ToArray();
                return File(content, "application/pdf", "Attendance.pdf");
            }
        }


    }
}
