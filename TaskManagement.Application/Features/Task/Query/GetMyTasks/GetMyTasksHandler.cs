using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.Task;
using TaskManagement.Application.DTOs.ResponseDTOs.Common;
using TaskManagement.Application.DTOs.ResponseDTOs.Task;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Task.Query.GetMyTasks;

public class GetMyTasksHandler
    : IRequestHandler<GetMyTasksQuery, PagedResultDto<TaskListItemDto>>
{
    private readonly ITaskReadService _readService;
    private readonly ICommonService _commonService;

    public GetMyTasksHandler(ITaskReadService readService, ICommonService commonService)
    {
        _readService = readService;
        _commonService = commonService;
    }

    public Task<PagedResultDto<TaskListItemDto>> Handle(GetMyTasksQuery request, CancellationToken ct)
    {
        var dto = _commonService.Mapper.Map<GetMyTasksDto>(request);

        return _readService.GetMyTasksAsync(dto, ct);
    }
}
