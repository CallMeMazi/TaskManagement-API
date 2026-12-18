using AutoMapper.QueryableExtensions;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.DTOs.ResponseDTOs.UserToken;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.ReadService;
using TaskManagement.Domain.Entities.BaseEntities;
using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.Infrastructure.Persistence.DbContexts;

namespace TaskManagement.Infrastructure.Services.ReadServices;

public class AuthReadService(ApplicationDbContext db, ICommonService _commonService)
    : ReadServiceBase(db), IAuthReadService
{
    public async Task<List<UserTokenDetailsDto>> GetUserActiveTokensAsync(long userId, CancellationToken ct)
    {
        var tokensDto = await Db.Set<UserToken>()
            .AsNoTracking()
            .Where(t => t.UserId == userId && t.TokenStatus == TokenStatusType.Active)
            .ProjectTo<UserTokenDetailsDto>(_commonService.Mapper.ConfigurationProvider)
            .ToListAsync(ct);

        if (tokensDto is null || !tokensDto.Any())
            throw new Exception($"any tokens for {userId} UserId was not found. in {nameof(GetUserActiveTokensAsync)} method!");

        return tokensDto;
    }
}
