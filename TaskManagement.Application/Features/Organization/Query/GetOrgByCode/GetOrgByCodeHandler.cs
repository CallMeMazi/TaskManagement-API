using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Organization;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Organization.Query.GetOrgByCode;
public class GetOrgByCodeHandler
    : IRequestHandler<GetOrgByCodeQuery, OrgDetailsDto>
{
    private readonly IOrganizationReadService _readService;

    public GetOrgByCodeHandler(IOrganizationReadService readService)
        => _readService = readService;

    public Task<OrgDetailsDto> Handle(GetOrgByCodeQuery request, CancellationToken ct)
        => _readService.GetOrgByCodeAsync(request.OrgCode, request.UserId, ct);
}
