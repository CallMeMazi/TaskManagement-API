using TaskManagement.Application.DTOs.ResponseDTOs.Task;
using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Dashboard;

public record DashboardDeadlineDto(
    long Id,
    long ProjectId,
    string TaskName,
    string ProjectName,
    DateTime TaskDeadline,
    TaskPriority Priority,
    TaskStatusType Status,
    IReadOnlyList<TaskAssigneeDto> Assignees
);