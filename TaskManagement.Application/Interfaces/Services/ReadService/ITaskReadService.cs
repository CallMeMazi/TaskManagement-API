using TaskManagement.Application.DTOs.RequestDTOs.Task;
using TaskManagement.Application.DTOs.ResponseDTOs.Common;
using TaskManagement.Application.DTOs.ResponseDTOs.Task;
using TaskManagement.Application.DTOs.ResponseDTOs.TaskInfo;

namespace TaskManagement.Application.Interfaces.Services.ReadService;

public interface ITaskReadService
{
    Task<PagedResultDto<TaskListItemDto>> GetTasksAsync(GetTasksDto filter, CancellationToken ct);
    Task<PagedResultDto<TaskListItemDto>> GetMyTasksAsync(GetMyTasksDto query, CancellationToken ct);
    Task<List<TaskAssignmentDetailsDto>> GetTaskAssignmentsAsync(long taskId, long userId, CancellationToken ct);
    Task<TaskDetailsDto> GetTaskByIdAsync(long taskId, long userId, CancellationToken ct);
    Task<TaskInfoDetailsDto> GetTaskInfoByIdAsync(long taskInfoId, long userId, CancellationToken ct);
}
