using System.ComponentModel.DataAnnotations;

namespace EmployeeManagementSystem.Models
{
    public class Departments
    {
        [Key]
        public int Id { get; set; }
        [Required]
        [MaxLength(100)]
        public string Name { get; set; }

        [MaxLength(250)]
        public string? Description { get; set; }
    }
}
