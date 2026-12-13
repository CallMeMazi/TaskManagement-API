namespace TaskManagement.Application.DTOs.ResponseDTOs.Task;

public record TaskAssignmentDetailsDto(
    long Id,
    long UserId,
    string FirstName,
    string LastName,
    string MobileNumber,
    bool IsInProgress,
    byte TotalTimeSpent,
    byte StartTaskCount,
    DateTime? LastStartedAt,
    DateTime AssignedAt
);