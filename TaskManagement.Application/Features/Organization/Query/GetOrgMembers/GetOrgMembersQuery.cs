using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Organization;

namespace TaskManagement.Application.Features.Organization.Query.GetOrgMembers;

public record GetOrgMembersQuery(long OrgId, long UserId, string? Search)
    : IRequest<List<OrgMemberListItemDto>>;
