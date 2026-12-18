using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.UserToken;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.UserToken.Query.GetUserActiveTokens;
public class GetUserActiveTokensHandler
    : IRequestHandler<GetUserActiveTokensQuery, List<UserTokenDetailsDto>>
{
    private readonly IAuthReadService _readService;

    public GetUserActiveTokensHandler(IAuthReadService readService)
    {
        _readService = readService;
    }

    public Task<List<UserTokenDetailsDto>> Handle(GetUserActiveTokensQuery request, CancellationToken ct)
        => _readService.GetUserActiveTokensAsync(request.UserId, ct);
}
