namespace TaskManagement.Application.DTOs.ResponseDTOs.User;

public record UserLookupDto(
    long Id,
    string FirstName,
    string LastName,
    string MobileNumber,
    string Email
);
