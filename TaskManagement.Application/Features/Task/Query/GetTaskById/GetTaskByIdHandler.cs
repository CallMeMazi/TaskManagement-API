using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Task;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Task.Query.GetTaskById;
public class GetTaskByIdHandler
    : IRequestHandler<GetTaskByIdQuery, TaskDetailsDto>
{
    private readonly ITaskReadService _readService;

    public GetTaskByIdHandler(ITaskReadService readService)
    {
        _readService = readService;
    }

    public Task<TaskDetailsDto> Handle(GetTaskByIdQuery request, CancellationToken ct)
        => _readService.GetTaskByIdAsync(request.TaskId, request.UserId, ct);
}
