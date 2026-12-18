using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Common;
using TaskManagement.Application.DTOs.ResponseDTOs.Task;
using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.Features.Task.Query.GetTasks;

public record GetTasksQuery(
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
) : IRequest<PagedResultDto<TaskListItemDto>>;
