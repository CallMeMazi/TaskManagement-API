using AutoMapper.QueryableExtensions;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.DTOs.ResponseDTOs.User;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.ReadService;
using TaskManagement.Application.Utilities.Exceptions;
using TaskManagement.Domain.Entities.BaseEntities;
using TaskManagement.Infrastructure.Persistence.DbContexts;

namespace TaskManagement.Infrastructure.Services.ReadServices;

public class UserReadService(ApplicationDbContext db, ICommonService _commonService)
    : ReadServiceBase(db), IUserReadService
{
    public async Task<UserDetailsDto> GetUserByIdAsync(long userId, CancellationToken ct)
    {
        var userDto = await Db.Set<User>()
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .ProjectTo<UserDetailsDto>(_commonService.Mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct);

        if (userDto is null)
            throw new NotFoundException("کاربری با این آیدی وجود ندارد!");

        return userDto;
    }
    public async Task<UserDetailsDto> GetUserByMobileNumberAsync(string mobileNumber, CancellationToken ct)
    {
        var userDto = await Db.Set<User>()
            .AsNoTracking()
            .Where(u => u.MobileNumber == mobileNumber)
            .ProjectTo<UserDetailsDto>(_commonService.Mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct);

        if (userDto is null)
            throw new NotFoundException("کاربری با این شماره موبایل وجود ندارد!");

        return userDto;
    }
}
