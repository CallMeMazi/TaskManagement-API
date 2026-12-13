using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Task;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Task.Query.GetTaskAssignments;

public class GetTaskAssignmentsHandler
    : IRequestHandler<GetTaskAssignmentsQuery, List<TaskAssignmentDetailsDto>>
{
    private readonly ITaskReadService _readService;

    public GetTaskAssignmentsHandler(ITaskReadService readService)
        => _readService = readService;

    public Task<List<TaskAssignmentDetailsDto>> Handle(GetTaskAssignmentsQuery request, CancellationToken ct)
        => _readService.GetTaskAssignmentsAsync(request.TaskId, request.UserId, ct);
}
