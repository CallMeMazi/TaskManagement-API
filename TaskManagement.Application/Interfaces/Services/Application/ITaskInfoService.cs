using TaskManagement.Application.DTOs.RequestDTOs.TaskInfo;

namespace TaskManagement.Application.Interfaces.Services.Application;
public interface ITaskInfoService
{
    Task CreateTaskInfoAsync(CreateTaskInfoAppDto command, CancellationToken ct);
}
