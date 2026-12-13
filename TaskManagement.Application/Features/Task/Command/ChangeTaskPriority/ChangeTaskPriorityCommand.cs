using MediatR;
using TaskManagement.Domain.Enums.Priority;

namespace TaskManagement.Application.Features.Task.Command.ChangeTaskPriority;

public record ChangeTaskPriorityCommand(
    long UserId,
    long TaskId,
    TaskPriority Priority
) : IRequest;
