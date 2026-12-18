using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.TaskInfo;
using TaskManagement.Application.Interfaces.Services.Application;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.TaskInfo.Query.GetTaskInfoById;
public class GetTaskInfoByIdHandler
    : IRequestHandler<GetTaskInfoByIdQuery, TaskInfoDetailsDto>
{
    private readonly ITaskReadService _readService;

    public GetTaskInfoByIdHandler(ITaskReadService readService)
    {
        _readService = readService;
    }

    public Task<TaskInfoDetailsDto> Handle(GetTaskInfoByIdQuery request, CancellationToken ct)
        => _readService.GetTaskInfoByIdAsync(request.TaskInfoId, request.UserId, ct);
}
