using TaskManagement.Domain.Enums.Priority;

namespace TaskManagement.Application.DTOs.RequestDTOs.Task;

public record ChangeTaskPriorityAppDto(long TaskId, long UserId, TaskPriority Priority);