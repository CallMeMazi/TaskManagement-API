using TaskManagement.Application.DTOs.ResponseDTOs.User;

namespace TaskManagement.Application.Interfaces.Services.ReadService;

public interface IUserReadService
{
    Task<UserDetailsDto> GetUserByIdAsync(long userId, CancellationToken ct);
    Task<UserDetailsDto> GetUserByMobileNumberAsync(string mobileNumber, CancellationToken ct);
}
