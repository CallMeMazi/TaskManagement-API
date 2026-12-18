using TaskManagement.Application.DTOs.RequestDTOs.Invitatoin;

namespace TaskManagement.Application.Interfaces.Services.Application;

public interface IInvitationService
{
    Task<long> AcceptInvitationAsync(AcceptOrgInvitationAppDto command, CancellationToken ct);
    Task<string> GenerateInviteLinkByUserIdAsync(CreateOrgInvitatoinAppDto command, CancellationToken ct);
    Task RevokeInvitationAsync(RevokeOrgInvitationAppDto command, CancellationToken ct);
}
