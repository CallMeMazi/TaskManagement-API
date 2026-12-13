using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Invitation;

namespace TaskManagement.Application.Features.Invitation.Query.GetMyInvitations;

public record GetMyInvitationsQuery(long UserId)
    : IRequest<List<MyInvitationListItemDto>>;
