using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.User;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;

namespace TaskManagement.Application.Features.User.Command.DeleteUser;

public class DeleteUserHandler
    : IRequestHandler<DeleteUserCommand>
{
    private readonly IUserWriteService _userService;
    private readonly ICommonService _common;

    public DeleteUserHandler(IUserWriteService userService, ICommonService common)
    {
        _userService = userService;
        _common = common;
    }

    public System.Threading.Tasks.Task Handle(DeleteUserCommand request, CancellationToken ct)
    {
        var dto = _common.Mapper.Map<DeleteUserAppDto>(request);

        return _userService.SoftDeleteUserAsync(dto, ct);
    }
}