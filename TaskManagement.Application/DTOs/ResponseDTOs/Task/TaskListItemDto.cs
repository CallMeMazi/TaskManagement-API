using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.Domain.Enums.Types.Application;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Task;

public record TaskListItemDto(
    long Id,
    long ProjId,
    string ProjName,
    long OrgId,
    string OrgName,
    string TaskName,
    string TaskDescription,
    TaskType TaskType,
    TaskStatusType TaskStatus,
    TaskPriority Priority,
    DateTime TaskDeadline,
    byte TaskProgress,
    bool IsActive,
    IReadOnlyList<TaskAssigneeDto> Assignees,
    bool AssignedToMe,
    bool IsWorking,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);