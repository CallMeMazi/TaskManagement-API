using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Invitation;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Invitation.Query.GetOrgInvitations;

public class GetOrgInvitationsHandler
    : IRequestHandler<GetOrgInvitationsQuery, List<OrgInvitationListItemDto>>
{
    private readonly IInvitationReadService _readService;

    public GetOrgInvitationsHandler(IInvitationReadService readService)
        => _readService = readService;

    public Task<List<OrgInvitationListItemDto>> Handle(GetOrgInvitationsQuery request, CancellationToken ct)
        => _readService.GetOrgInvitationsAsync(request.OrgId, request.UserId, ct);
}
