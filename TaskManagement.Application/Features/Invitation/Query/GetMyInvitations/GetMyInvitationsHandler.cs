using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Invitation;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Invitation.Query.GetMyInvitations;

public class GetMyInvitationsHandler
    : IRequestHandler<GetMyInvitationsQuery, List<MyInvitationListItemDto>>
{
    private readonly IInvitationReadService _readService;

    public GetMyInvitationsHandler(IInvitationReadService readService)
        => _readService = readService;

    public Task<List<MyInvitationListItemDto>> Handle(GetMyInvitationsQuery request, CancellationToken ct)
        => _readService.GetMyInvitationsAsync(request.UserId, ct);
}
