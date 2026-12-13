using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Types.Application;

namespace TaskManagenemt.API.RequestModels.Task;

public record CreateTaskRequest(
    long ProjId,
    string TaskName,
    string TaskDescription,
    TaskType TaskType,
    DateTime TaskDeadLine,
    List<long>? UserIds,
    TaskPriority Priority = TaskPriority.Medium
);
