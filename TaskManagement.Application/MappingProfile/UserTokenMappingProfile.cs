using AutoMapper;
using TaskManagement.Application.DTOs.RequestDTOs.UserToken;
using TaskManagement.Application.DTOs.ResponseDTOs.UserToken;
using TaskManagement.Application.Features.User.Command.ChangePasswordUser;
using TaskManagement.Application.Features.UserToken.Command.LoginUser;
using TaskManagement.Application.Features.UserToken.Command.LogoutUser;
using TaskManagement.Application.Features.UserToken.Command.RefreshUserToken;
using TaskManagement.Application.Features.UserToken.Command.RevokeAllTokensExceptCurrentByUserId;
using TaskManagement.Application.Features.UserToken.Command.RevokeTokenByDeviceId;
using TaskManagement.Domain.Entities.BaseEntities;

namespace TaskManagement.Application.MappingProfile;
public class UserTokenMappingProfile : Profile
{
    public UserTokenMappingProfile()
    {
        // Read Mappings
        CreateMap<UserToken, UserTokenDetailsDto>();

        // MediatR Mappings
        CreateMap<LoginUserCommand, LoginUserAppDto>();
        CreateMap<LogoutUserCommand, LogoutUserAppDto>();
        CreateMap<RefreshUserTokenCommand, RefreshUserTokenAppDto>();
        CreateMap<RevokeTokenByDeviceIdCommand, RevokeUserTokenAppDto>();
        CreateMap<RevokeAllTokensExceptCurrentByUserIdCommand, RevokeUserTokenAppDto>();
        CreateMap<ChangePasswordUserCommand, RevokeUserTokenAppDto>();
    }
}
