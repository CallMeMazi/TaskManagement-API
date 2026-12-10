namespace TaskManagement.Domain.Interface.Services;
public interface IUserTokenDomainService
{
    Task EnsureCanLoginAsync(long userId, string deviceId, CancellationToken ct);
}
