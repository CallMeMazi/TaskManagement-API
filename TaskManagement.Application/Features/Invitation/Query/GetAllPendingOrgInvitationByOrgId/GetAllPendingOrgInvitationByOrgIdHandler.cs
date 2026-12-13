using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Invitation;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Invitation.Query.GetAllPendingOrgInvitationByOrgId;
public class GetAllPendingOrgInvitationByOrgIdHandler
    : IRequestHandler<GetAllPendingOrgInvitationByOrgIdQuery, List<OrgInvitationDetailsDto>>
{
    private readonly IInvitationReadService _readService;

    public GetAllPendingOrgInvitationByOrgIdHandler(IInvitationReadService readService)
    {
        _readService = readService;
    }

    public Task<List<OrgInvitationDetailsDto>> Handle(GetAllPendingOrgInvitationByOrgIdQuery request, CancellationToken ct)
        => _readService.GetAllPendingOrgInvitationByOrgIdAsync(request.OrgId, ct);
}
