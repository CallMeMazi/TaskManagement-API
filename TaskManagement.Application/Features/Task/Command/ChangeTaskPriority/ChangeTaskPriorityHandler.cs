using MediatR;
using TaskManagement.Application.Auditing;
using TaskManagement.Application.DTOs.InternalDTOs.Common;
using TaskManagement.Application.DTOs.RequestDTOs.Task;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.Log;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;
using TaskManagement.Domain.Enums.Types.Application;

namespace TaskManagement.Application.Features.Task.Command.ChangeTaskPriority;

public class ChangeTaskPriorityHandler
    : IRequestHandler<ChangeTaskPriorityCommand>
{
    private readonly ITaskWriteService _taskService;
    private readonly IUnitOfWork _uow;
    private readonly IAuditLogService _audit;
    private readonly ICommonService _commonService;

    public ChangeTaskPriorityHandler(ITaskWriteService taskService, IUnitOfWork uow, IAuditLogService audit
        , ICommonService commonService)
    {
        _taskService = taskService;
        _uow = uow;
        _audit = audit;
        _commonService = commonService;
    }

    public async System.Threading.Tasks.Task Handle(ChangeTaskPriorityCommand request, CancellationToken ct)
    {
        var dto = _commonService.Mapper.Map<ChangeTaskPriorityAppDto>(request);

        await _taskService.ChangeTaskPriorityAsync(dto, ct);

        _audit.Stage(new AuditEntryInternalDto(
            AuditActions.TaskPriorityChanged,
            EntityType.Task,
            request.TaskId,
            request.UserId,
            Metadata: AuditMetadata.Pairs(("Priority", request.Priority.ToString()))));

        await _uow.SaveAsync(ct);
    }
}
