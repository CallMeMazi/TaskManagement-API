using TaskManagement.Application.DTOs.InternalDTOs.UserToken;
using TaskManagement.Application.DTOs.RequestDTOs.UserToken;
using TaskManagement.Application.DTOs.ResponseDTOs.UserToken;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;
using TaskManagement.Application.Utilities.Exceptions;
using TaskManagement.Common.Helpers;
using TaskManagement.Domain.Entities.BaseEntities;
using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.Domain.Interface.Services;

namespace TaskManagement.Application.Services.WriteServices;

public class UserTokenWriteService : IUserTokenWriteService
{
    private readonly ICommonService _common;
    private readonly IUserTokenDomainService _tokenDomainService;
    private readonly IUnitOfWork _uow;

    public UserTokenWriteService(ICommonService common, IUserTokenDomainService tokenDomainService, IUnitOfWork unitOfWork)
    {
        _common = common;
        _tokenDomainService = tokenDomainService;
        _uow = unitOfWork;
    }

    public async Task<UserTokenDto> RegisterUserAsync(RegisterUserTokenAppDto command, CancellationToken ct)
    {
        var user = await _uow.User.GetByIdAsync(command.UserId, false, ct);

        var tokenResult = _common.Jwt.GenerateAccessTokenAndRefreshToken
            (new GenerateTokensInternalDto(user!.Id, user.MobileNumber, user.SecurityStamp, command.DeviceId));

        if (!tokenResult.IsSuccess)
            throw new ValidationFailureException(tokenResult.Message);

        (string accessTokenHashed, string refreshTokenHashed) = HashAcceesTokenAndRefreshToken(tokenResult.Result!.AccessTokenHash, tokenResult.Result.RefreshTokenHash);

        var userToken = new UserToken(
            command.UserId,
            accessTokenHashed,
            refreshTokenHashed,
            user.SecurityStamp,
            DateTime.Now.AddDays(_common.AppSettings.JwtSetting.ExpirationDaysRefreshToken),
            command.DeviceId,
            command.UserIp,
            command.UserAgent
        );

        await _uow.UserToken.AddAsync(userToken, ct);

        return ToClientTokens(tokenResult.Result!);
    }
    public async Task<UserTokenDto> LoginUserAsync(LoginUserAppDto command, CancellationToken ct)
    {
        var user = await _uow.User.GetByFilterAsync(u => u.MobileNumber == command.MobileNumber, false, ct);
        if (user.IsNullParameter())
            throw new NotFoundException("کاربری با این شماره موبایل پیدا نشد!");

        _common.Password.VerifyAndCheck(user!.PasswordHash, command.Password, "شماره موبایل یا رمز عبور اشتباه است!");

        // Check user active device count
        await _tokenDomainService.EnsureCanLoginAsync(user.Id, command.DeviceId, ct);

        var previousDeviceTokens = await _uow.UserToken.GetAllByFilterAsync(ut =>
            ut.UserId == user.Id
            && ut.DeviceId == command.DeviceId
            && ut.TokenStatus == TokenStatusType.Active,
            true,
            ct
        );
        previousDeviceTokens.ForEach(ut => ut.RevokeToken());

        var tokenResult = _common.Jwt.GenerateAccessTokenAndRefreshToken
            (new GenerateTokensInternalDto(user.Id, command.MobileNumber, user.SecurityStamp, command.DeviceId));

        if (!tokenResult.IsSuccess)
            throw new ValidationFailureException(tokenResult.Message);

        (string accessTokenHashed, string refreshTokenHashed) = HashAcceesTokenAndRefreshToken(tokenResult.Result!.AccessTokenHash, tokenResult.Result.RefreshTokenHash);

        var userToken = new UserToken(
            user!.Id,
            accessTokenHashed,
            refreshTokenHashed,
            user.SecurityStamp,
            DateTime.Now.AddDays(_common.AppSettings.JwtSetting.ExpirationDaysRefreshToken),
            command.DeviceId,
            command.UserIp,
            command.UserAgent
        );

        await _uow.UserToken.AddAsync(userToken, ct);

        return ToClientTokens(tokenResult.Result!);
    }
    public async System.Threading.Tasks.Task LogoutUserAsync(LogoutUserAppDto command, CancellationToken ct)
    {
        var deviceToken = await _uow.UserToken.GetByFilterAsync(ut =>
            ut.TokenStatus == TokenStatusType.Active
            && ut.DeviceId == command.DeviceId
            && ut.UserId == command.UserId,
            true,
            ct
        );
        if (deviceToken.IsNullParameter())
            throw new NotFoundException("توکنی برای شما با این اطلاعات یافت نشد!");

        var validateResult = _common.Jwt.ValidateAccessTokenAndGetPrincipal(command.AccessToken, command.DeviceId);
        if (!validateResult.IsSuccess)
            throw new ValidationFailureException(validateResult.Message);

        _common.Password.VerifyAndCheck(deviceToken!.AccessTokenHash, command.AccessToken, "توکن ارسالی شما نامعتبر است");

        deviceToken.RevokeToken();
    }
    public async Task<UserTokenDto> RefreshTokenAsync(RefreshUserTokenAppDto command, CancellationToken ct)
    {
        var deviceTokens = await _uow.UserToken.GetAllByFilterWithUserAsync(ut =>
            ut.TokenStatus == TokenStatusType.Active && ut.DeviceId == command.DeviceId, 
            true, 
            ct
        );

        if (deviceTokens.Count == 0)
            throw new NotFoundException("برای شما در این دستگاه یا مرورگر توکنی یافت نشد!");

        var token = deviceTokens.FirstOrDefault(ut => _common.Password.Verify(ut.RefreshTokenHash, command.RefreshToken).IsSuccess);
        if (token is null)
            throw new ValidationFailureException("رفرش توکن نامعتبر است!");

        foreach (var extra in deviceTokens.Where(ut => ut.Id != token.Id))
            extra.RevokeToken();

        if (token.User.SecurityStamp != token.SecurityStamp)
        {
            token.RevokeToken();
            await _uow.SaveAsync(ct);
            throw new ConflictException("اطلاعات کاربری بروزرسانی شده، لطفا دوباره وارد شوید!");
        }

        var newTokensResult = _common.Jwt.GenerateAccessTokenAndRefreshToken(new GenerateTokensInternalDto(
            token.User.Id,
            token.User.MobileNumber,
            token.User.SecurityStamp,
            command.DeviceId));

        if (!newTokensResult.IsSuccess)
            throw new ValidationFailureException(newTokensResult.Message);

        (string accessToken, string refreshToken) = HashAcceesTokenAndRefreshToken(newTokensResult.Result!.AccessTokenHash, newTokensResult.Result.RefreshTokenHash);

        token.RefreshToken(accessToken, refreshToken, _common.AppSettings.JwtSetting.ExpirationDaysRefreshToken);

        return ToClientTokens(newTokensResult.Result!);
    }
    public async System.Threading.Tasks.Task RevokeTokenByDeviceIdAsync(RevokeUserTokenAppDto command, CancellationToken ct)
    {
        var token = await _uow.UserToken.GetByFilterAsync(ut =>
            ut.UserId == command.UserId
            && ut.TokenStatus == TokenStatusType.Active
            && ut.DeviceId == command.DeviceId,
            true,
            ct
        );
        if (token.IsNullParameter())
            throw new NotFoundException("توکنی با این اطلاعات یافت نشد!");

        token!.RevokeToken();
    }
    public async System.Threading.Tasks.Task RevokeAllTokensByUserIdAsync(long userId, CancellationToken ct)
    {
        var tokens = await _uow.UserToken.GetAllByFilterAsync(ut =>
            ut.UserId == userId
            && ut.TokenStatus == TokenStatusType.Active,
            true,
            ct
        );
        if (tokens.IsNullParameter() || !tokens.Any())
            return;

        tokens.ForEach(ut =>
            ut.RevokeToken()
        );
    }
    public async System.Threading.Tasks.Task RevokeAllTokensExceptCurrentByUserIdAsync(RevokeUserTokenAppDto command, CancellationToken ct)
    {
        var tokens = await _uow.UserToken.GetAllByFilterAsync(ut =>
            ut.UserId == command.UserId
            && ut.DeviceId != command.DeviceId
            && ut.TokenStatus == TokenStatusType.Active,
            true,
            ct
        );
        if (tokens.IsNullParameter() || !tokens.Any())
            return;

        tokens.ForEach(ut =>
            ut.RevokeToken()
        );
    }

    private (string accessToken, string refreshToken) HashAcceesTokenAndRefreshToken(string accessToken, string refreshToken)
    {
        var accessTokenHashedResult = _common.Password.Hash(accessToken);
        var refreshTokenHashedResult = _common.Password.Hash(refreshToken);

        return (accessTokenHashedResult.Result!, refreshTokenHashedResult.Result!);
    }
    private UserTokenDto ToClientTokens(UserTokenDto generated)
        => new(generated.AccessTokenHash, generated.RefreshTokenHash
            , DateTimeOffset.Now.AddMinutes(_common.AppSettings.JwtSetting.ExpirationMinutesAccessToken));
}
