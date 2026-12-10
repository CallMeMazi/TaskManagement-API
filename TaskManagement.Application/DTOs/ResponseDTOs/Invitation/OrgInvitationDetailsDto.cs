using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Invitation;
public record OrgInvitationDetailsDto(
    long Id,
    long OrgId,
    long UserId,
    string Token,
    OrgInvitationStatusType Status,
    DateTime ExpiredAt,
    DateTime? RevokedAt,
    DateTime CreatedAt
);