using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Invitation;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Invitation.Query.GetAllOrgInvitationByOrgId;
public class GetAllOrgInvitationByOrgIdHandler
    : IRequestHandler<GetAllOrgInvitationByOrgIdQuery, List<OrgInvitationDetailsDto>>
{
    private readonly IInvitationReadService _readService;

    public GetAllOrgInvitationByOrgIdHandler(IInvitationReadService readService)
    {
        _readService = readService;
    }

    public Task<List<OrgInvitationDetailsDto>> Handle(GetAllOrgInvitationByOrgIdQuery request, CancellationToken ct)
        => _readService.GetAllOrgInvitationByOrgIdAsync(request.OrgId, ct);
}
