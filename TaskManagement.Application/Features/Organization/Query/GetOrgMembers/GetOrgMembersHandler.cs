using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Organization;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Organization.Query.GetOrgMembers;

public class GetOrgMembersHandler
    : IRequestHandler<GetOrgMembersQuery, List<OrgMemberListItemDto>>
{
    private readonly IOrganizationReadService _readService;

    public GetOrgMembersHandler(IOrganizationReadService readService)
        => _readService = readService;

    public Task<List<OrgMemberListItemDto>> Handle(GetOrgMembersQuery request, CancellationToken ct)
        => _readService.GetOrgMembersAsync(request.OrgId, request.UserId, request.Search, ct);
}
