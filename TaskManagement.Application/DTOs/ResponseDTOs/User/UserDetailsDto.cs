namespace TaskManagement.Application.DTOs.ResponseDTOs.User;
public record UserDetailsDto(
    long Id,
    string MobileNumber,
    string Email,
    string FirstName,
    string LastName,
    sbyte Points,
    DateTime CreatedAt,
    DateTime? LastLoginDate
);