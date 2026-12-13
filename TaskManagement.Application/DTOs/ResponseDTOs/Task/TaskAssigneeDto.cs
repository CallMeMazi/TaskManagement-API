namespace TaskManagement.Application.DTOs.ResponseDTOs.Task;

public record TaskAssigneeDto(
    long UserId,
    string FirstName,
    string LastName
);