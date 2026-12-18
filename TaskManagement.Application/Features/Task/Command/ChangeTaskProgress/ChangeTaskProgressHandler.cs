using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.Task;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;

namespace TaskManagement.Application.Features.Task.Command.ChangeTaskProgress;
public class ChangeTaskProgressHandler
    : IRequestHandler<ChangeTaskProgressCommand>
{
    private readonly IUnitOfWork _uow;
    private readonly ITaskWriteService _taskService;
    private readonly ICommonService _common;

    public ChangeTaskProgressHandler(ITaskWriteService taskService, ICommonService common, IUnitOfWork uow)
    {
        _taskService = taskService;
        _common = common;
        _uow = uow;
    }

    public async System.Threading.Tasks.Task Handle(ChangeTaskProgressCommand request, CancellationToken ct)
    {
        var dto = _common.Mapper.Map<ChangeTaskProgressAppDto>(request);

        await _taskService.ChangeTaskProgressAsync(dto, ct);

        await _uow.SaveAsync(ct);
    }
}
