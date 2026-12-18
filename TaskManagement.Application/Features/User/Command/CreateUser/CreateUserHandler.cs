using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.User;
using TaskManagement.Application.DTOs.RequestDTOs.UserToken;
using TaskManagement.Application.DTOs.ResponseDTOs.UserToken;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;

namespace TaskManagement.Application.Features.User.Command.CreateUser;

public class CreateUserHandler
    : IRequestHandler<CreateUserCommand, UserTokenDto>
{
    private readonly IUnitOfWork _uow;
    private readonly IUserWriteService _userService;
    private readonly IUserTokenWriteService _authService;
    private readonly ICommonService _common;

    public CreateUserHandler(IUnitOfWork uow, IUserWriteService userService, IUserTokenWriteService authServiec
        , ICommonService common)
    {
        _uow = uow;
        _userService = userService;
        _authService = authServiec;
        _common = common;
    }

    public async Task<UserTokenDto> Handle(CreateUserCommand request, CancellationToken ct)
    {
        var dto = _common.Mapper.Map<CreateUserAppDto>(request);

        // Create User And Return UserID
        var userId = await _userService.CreateUserAsync(dto, ct);

        await _uow.SaveAsync(ct);   

        // Generate User tokens(regester) after creation
        var userTokenDto = await _authService.RegisterUserAsync(new RegisterUserTokenAppDto(
            userId,
            request.DeviceId,
            request.UserIp,
            request.UserAgent),
            ct
        );

        await _uow.SaveAsync(ct);

        return userTokenDto;
    }
}