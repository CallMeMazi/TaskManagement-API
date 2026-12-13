using TaskManagement.Domain.Enums.Roles;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Dashboard;

public record DashboardWorkloadDto(
    long UserId,
    string FirstName,
    string LastName,
    OrganizationRole? Role,
    int OpenTasks,
    int FinishedTasks
);