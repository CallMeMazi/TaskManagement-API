namespace TaskManagement.Application.DTOs.ResponseDTOs.UserToken;
public record UserTokenDetailsDto(
    long Id,
    long UserId,
    string AccessTokenHash,
    string RefreshTokenHash,
    DateTime CreatedAt,
    DateTime LastUsedAt,
    DateTime ExpiredAt,
    string DeviceId,
    string UserIp,
    string userAgent
);