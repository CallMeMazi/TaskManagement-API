using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Invitation;

public record OrgInvitationListItemDto(
    long Id,
    long OrgId,
    long UserId,
    string FirstName,
    string LastName,
    string MobileNumber,
    string Token,
    OrgInvitationStatusType Status,
    DateTime ExpiredAt,
    DateTime? RevokedAt,
    DateTime CreatedAt
);