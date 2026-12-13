using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.DTOs.RequestDTOs.Project;

public record GetProjectsByOrgDto(
    long OrgId,
    long UserId,
    string? Search,
    ProjectStatusType? Status
);