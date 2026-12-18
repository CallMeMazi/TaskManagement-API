using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Invitation;

namespace TaskManagement.Application.Features.Invitation.Query.GetOrgInvitations;

public record GetOrgInvitationsQuery(long OrgId, long UserId)
    : IRequest<List<OrgInvitationListItemDto>>;
