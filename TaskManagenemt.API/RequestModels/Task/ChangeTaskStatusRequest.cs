using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagenemt.API.RequestModels.Task;

public record ChangeTaskStatusRequest(TaskStatusType TaskStatus);
