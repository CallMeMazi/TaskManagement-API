using TaskManagement.Application.DTOs.RequestDTOs.TaskInfo;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;
using TaskManagement.Application.Utilities.Exceptions;
using TaskManagement.Common.Helpers;
using TaskManagement.Domain.Entities.BaseEntities;

namespace TaskManagement.Application.Services.WriteServices;
public class TaskInfoWriteService : ITaskInfoWriteService
{
    private readonly IUnitOfWork _uow;
    private readonly ICommonService _common;

    public TaskInfoWriteService(IUnitOfWork unitOfWork, ICommonService common)
    {
        _uow = unitOfWork;
        _common = common;
    }

    public async System.Threading.Tasks.Task CreateTaskInfoAsync(CreateTaskInfoAppDto command, CancellationToken ct)
    {
        var taskAssignment = await _uow.TaskAssignment.GetByFilterAsync(ta =>
            ta.TaskId == command.TaskId
            && ta.UserId == command.UserId,
            false,
            ct
        );
        if (taskAssignment.IsNullParameter())
            throw new NotFoundException("اطلاعات نامعتبر است!");

        var taskInfo = _common.Mapper.Map<TaskInfo>(taskAssignment, opt => opt.Items[nameof(TaskInfo.TaskInfoDescription)] = command.TaskInfoDescription);

        await _uow.TaskInfo.AddAsync(taskInfo, ct);
    }
}
