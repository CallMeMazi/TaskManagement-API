using TaskManagement.Application.DTOs.ResponseDTOs.UserToken;

namespace TaskManagement.Application.Interfaces.Services.ReadService;

public interface IAuthReadService
{
    Task<List<UserTokenDetailsDto>> GetUserActiveTokensAsync(long userId, CancellationToken ct);
}
