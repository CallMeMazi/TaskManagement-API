using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Task;

namespace TaskManagement.Application.Features.Task.Query.GetTaskAssignments;

public record GetTaskAssignmentsQuery(long TaskId, long UserId)
    : IRequest<List<TaskAssignmentDetailsDto>>;
