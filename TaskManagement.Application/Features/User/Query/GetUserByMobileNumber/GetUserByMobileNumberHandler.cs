using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.User;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.User.Query.GetUserByMobileNumber;
public class GetUserByMobileNumberHandler
    : IRequestHandler<GetUserByMobileNumberQuery, UserDetailsDto>
{
    private readonly IUserReadService _readService;

    public GetUserByMobileNumberHandler(IUserReadService readService)
    {
        _readService = readService;
    }

    public Task<UserDetailsDto> Handle(GetUserByMobileNumberQuery request, CancellationToken ct)
        => _readService.GetUserByMobileNumberAsync(request.MobileNumber, ct);
}
