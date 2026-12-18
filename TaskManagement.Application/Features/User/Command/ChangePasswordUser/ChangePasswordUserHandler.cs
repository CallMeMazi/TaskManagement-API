using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.User;
using TaskManagement.Application.DTOs.RequestDTOs.UserToken;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;

namespace TaskManagement.Application.Features.User.Command.ChangePasswordUser;

public record ChangePasswordUserHandler
    : IRequestHandler<ChangePasswordUserCommand>
{
    private readonly IUnitOfWork _uow;
    private readonly IUserWriteService _userService;
    private readonly IUserTokenWriteService _authService;
    private readonly ICommonService _common;

    public ChangePasswordUserHandler(IUserWriteService userService, IUserTokenWriteService authServiec, ICommonService common
        , IUnitOfWork uow)
    {
        _userService = userService;
        _authService = authServiec;
        _common = common;
        _uow = uow;
    }

    public async System.Threading.Tasks.Task Handle(ChangePasswordUserCommand request, CancellationToken ct)
    {
        var dto = _common.Mapper.Map<ChangePasswordUserAppDto>(request);

        await _userService.ChangePasswordUserAsync(dto, ct);

        var revokeDto = _common.Mapper.Map<RevokeUserTokenAppDto>(request);

        // revoke all User tokens except current
        await _authService.RevokeAllTokensExceptCurrentByUserIdAsync(revokeDto, ct);

        await _uow.SaveAsync(ct);
    }
}