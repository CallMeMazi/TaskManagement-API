using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.DTOs.RequestDTOs.Task;

public record GetTasksDto(
    long UserId,
    long? ProjectId,
    long? OrgId,
    TaskStatusType? Status,
    TaskPriority? Priority,
    long? AssigneeId,
    string? Search,
    string? SortBy,
    bool Descending,
    int Page,
    int PageSize
);
