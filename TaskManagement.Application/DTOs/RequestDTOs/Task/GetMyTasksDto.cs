using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.DTOs.RequestDTOs.Task;

public record GetMyTasksDto(long UserId,
    TaskStatusType? Status,
    TaskPriority? Priority,
    string? Search,
    int Page,
    int PageSize
);