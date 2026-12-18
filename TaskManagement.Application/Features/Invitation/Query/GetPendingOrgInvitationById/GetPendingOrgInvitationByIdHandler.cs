using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Invitation;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Invitation.Query.GetPendingOrgInvitationById;
public class GetPendingOrgInvitationByIdHandler
    : IRequestHandler<GetPendingOrgInvitationByIdQuery, OrgInvitationDetailsDto>
{
    private readonly IInvitationReadService _readService;

    public GetPendingOrgInvitationByIdHandler(IInvitationReadService readService)
    {
        _readService = readService;
    }

    public Task<OrgInvitationDetailsDto> Handle(GetPendingOrgInvitationByIdQuery request, CancellationToken ct)
        => _readService.GetPendingOrgInvitationByIdAsync(request.InvitationId, ct);
}
