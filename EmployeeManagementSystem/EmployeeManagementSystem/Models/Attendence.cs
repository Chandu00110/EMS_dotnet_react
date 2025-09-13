using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace EmployeeManagementSystem.Models
{
    public class Attendence
    {
        [Key]
        public int AttendanceId { get; set; }

        [Required]
        public int EmployeeId { get; set; }

        [ForeignKey("EmployeeId")]
        public Employee? Employee { get; set; }

        [Required]
        public DateTime Date { get; set; } = DateTime.UtcNow;

        public TimeSpan? CheckIn { get; set; }
        public TimeSpan? CheckOut { get; set; }

        // optional field to mark presence
        public bool IsPresent { get; set; } = true;
    }
}
