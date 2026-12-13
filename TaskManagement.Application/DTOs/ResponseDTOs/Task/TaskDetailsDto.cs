using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Types.Application;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Task;
public record TaskDetailsDto(
    long Id,
    long ProjId,
    long CreatorId,
    string TaskName,
    string TaskDescription,
    bool IsActive,
    TaskType TaskType,
    TaskStatusType TaskStatus,
    TaskPriority Priority,
    DateTime TaskDeadline,
    byte TaskProgress,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);