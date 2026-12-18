using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.User;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.User.Query.GetUserById;
public class GetUserByIdHandler
    : IRequestHandler<GetUserByIdQuery, UserDetailsDto>
{
    private readonly IUserReadService _readService;

    public GetUserByIdHandler(IUserReadService readService)
    {
        _readService = readService;
    }

    public Task<UserDetailsDto> Handle(GetUserByIdQuery request, CancellationToken ct)
        => _readService.GetUserByIdAsync(request.UserId, ct);
}
