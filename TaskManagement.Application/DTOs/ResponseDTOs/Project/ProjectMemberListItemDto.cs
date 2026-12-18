using TaskManagement.Domain.Enums.Roles;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Project;

public record ProjectMemberListItemDto(
    long UserId,
    string FirstName,
    string LastName,
    string MobileNumber,
    string Email,
    ProjectRole Role,
    DateTime JoinedAt
);
