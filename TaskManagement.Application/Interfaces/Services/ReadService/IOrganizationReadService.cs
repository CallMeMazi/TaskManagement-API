using TaskManagement.Application.DTOs.ResponseDTOs.Organization;

namespace TaskManagement.Application.Interfaces.Services.ReadService;

public interface IOrganizationReadService
{
    Task<List<OrgListItemDto>> GetMyOrganizationsAsync(long userId, string? search, CancellationToken ct);
    Task<List<OrgMemberListItemDto>> GetOrgMembersAsync(long orgId, long userId, string? search, CancellationToken ct);
    Task<OrgDetailsDto> GetOrgByCodeAsync(string orgCode, long userId, CancellationToken ct);
    Task<OrgDetailsDto> GetOrgByIdAsync(long id, long userId, CancellationToken ct);
}
