using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Invitation;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Invitation.Query.GetOrgInvitationById;
public class GetOrgInvitationByIdHandler
    : IRequestHandler<GetOrgInvitationByIdQuery, OrgInvitationDetailsDto>
{
    private readonly IInvitationReadService _readService;

    public GetOrgInvitationByIdHandler(IInvitationReadService readService)
    {
        _readService = readService;
    }

    public Task<OrgInvitationDetailsDto> Handle(GetOrgInvitationByIdQuery request, CancellationToken ct)
        => _readService.GetOrgInvitationByIdAsync(request.InvitationId, ct);
}
