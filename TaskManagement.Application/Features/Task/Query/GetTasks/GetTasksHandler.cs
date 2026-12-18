using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.Task;
using TaskManagement.Application.DTOs.ResponseDTOs.Common;
using TaskManagement.Application.DTOs.ResponseDTOs.Task;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Task.Query.GetTasks;

public class GetTasksHandler
    : IRequestHandler<GetTasksQuery, PagedResultDto<TaskListItemDto>>
{
    private readonly ITaskReadService _readService;
    private readonly ICommonService _commonService;

    public GetTasksHandler(ITaskReadService readService, ICommonService commonService)
    {
        _readService = readService;
        _commonService = commonService;
    }

    public Task<PagedResultDto<TaskListItemDto>> Handle(GetTasksQuery request, CancellationToken ct)
    {
        var dto = _commonService.Mapper.Map<GetTasksDto>(request);

        return _readService.GetTasksAsync(dto, ct);
    }
}
