using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.UserToken;
using TaskManagement.Application.DTOs.ResponseDTOs.UserToken;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;

namespace TaskManagement.Application.Features.UserToken.Command.RefreshUserToken;
public class RefreshUserTokenHandler
    : IRequestHandler<RefreshUserTokenCommand, UserTokenDto>
{
    private readonly IUnitOfWork _uow;
    private readonly IUserTokenWriteService _authService;
    private readonly ICommonService _common;

    public RefreshUserTokenHandler(IUserTokenWriteService authService, ICommonService common, IUnitOfWork uow)
    {
        _authService = authService;
        _common = common;
        _uow = uow;
    }

    public async Task<UserTokenDto> Handle(RefreshUserTokenCommand request, CancellationToken ct)
    {
        var dto = _common.Mapper.Map<RefreshUserTokenAppDto>(request);

        var userTokenDto = await _authService.RefreshTokenAsync(dto, ct);

        await _uow.SaveAsync(ct);

        return userTokenDto;
    }
}
