using TaskManagement.Application.DTOs.ResponseDTOs.Invitation;

namespace TaskManagement.Application.Interfaces.Services.ReadService;

public interface IInvitationReadService
{
    Task<List<OrgInvitationListItemDto>> GetOrgInvitationsAsync(long orgId, long userId, CancellationToken ct);
    Task<List<MyInvitationListItemDto>> GetMyInvitationsAsync(long userId, CancellationToken ct);
    Task<List<OrgInvitationDetailsDto>> GetAllOrgInvitationByOrgIdAsync(long orgId, CancellationToken ct);
    Task<List<OrgInvitationDetailsDto>> GetAllPendingOrgInvitationByOrgIdAsync(long orgId, CancellationToken ct);
    Task<OrgInvitationDetailsDto> GetOrgInvitationByIdAsync(long id, CancellationToken ct);
    Task<OrgInvitationDetailsDto> GetPendingOrgInvitationByIdAsync(long id, CancellationToken ct);
}
