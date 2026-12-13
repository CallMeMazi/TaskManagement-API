using TaskManagement.Application.DTOs.RequestDTOs.Project;
using TaskManagement.Application.DTOs.ResponseDTOs.Project;

namespace TaskManagement.Application.Interfaces.Services.ReadService;

public interface IProjectReadService
{
    Task<List<ProjectListItemDto>> GetProjectsAsync(GetProjectsByOrgDto query, CancellationToken ct);
    Task<List<ProjectMemberListItemDto>> GetProjectMembersAsync(long projectId, long userId, CancellationToken ct);
    Task<ProjectDetailsDto> GetProjectByIdAsync(long projectId, long userId, CancellationToken ct);
}
