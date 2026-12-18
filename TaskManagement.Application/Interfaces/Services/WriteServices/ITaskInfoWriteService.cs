using TaskManagement.Application.DTOs.RequestDTOs.TaskInfo;

namespace TaskManagement.Application.Interfaces.Services.WriteServices;
public interface ITaskInfoWriteService
{
    Task CreateTaskInfoAsync(CreateTaskInfoAppDto command, CancellationToken ct);
}
