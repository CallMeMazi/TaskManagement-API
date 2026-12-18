using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Dashboard;

public record DashboardTaskActivityDto(
    long Id,
    long ProjectId,
    string TaskName,
    string ProjectName,
    TaskStatusType Status,
    TaskPriority Priority,
    byte Progress,
    DateTime UpdatedAt
);