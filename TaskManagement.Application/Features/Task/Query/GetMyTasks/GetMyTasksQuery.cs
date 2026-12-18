using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Common;
using TaskManagement.Application.DTOs.ResponseDTOs.Task;
using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.Features.Task.Query.GetMyTasks;

public record GetMyTasksQuery(
    long UserId,
    TaskStatusType? Status,
    TaskPriority? Priority,
    string? Search,
    int Page,
    int PageSize
) : IRequest<PagedResultDto<TaskListItemDto>>;
