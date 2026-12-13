using TaskManagement.Domain.Enums.Priority;

namespace TaskManagenemt.API.RequestModels.Task;

public record ChangeTaskPriorityRequest(TaskPriority Priority);
