using AutoMapper;
using TaskManagement.Application.DTOs.RequestDTOs.User;
using TaskManagement.Application.DTOs.ResponseDTOs.User;
using TaskManagement.Application.Features.User.Command.ChangePasswordUser;
using TaskManagement.Application.Features.User.Command.CreateUser;
using TaskManagement.Application.Features.User.Command.DeleteUser;
using TaskManagement.Application.Features.User.Command.UpdateUser;
using TaskManagement.Domain.Entities.BaseEntities;

namespace TaskManagement.Application.MappingProfile;

public class UserMappingProfile : Profile
{
    public UserMappingProfile()
    {
        // Write Mappings
        CreateMap<CreateUserAppDto, User>().ConstructUsing((src, context) => new User(
            src.MobileNumber,
            src.Email,
            (string)context.Items[nameof(User.PasswordHash)],
            src.FirstName,
            src.LastName
        )).ForAllMembers(opt => opt.Ignore());

        // Read Mappings
        CreateMap<User, UserDetailsDto>();

        // MediatR Mappping
        CreateMap<CreateUserCommand, CreateUserAppDto>();
        CreateMap<UpdateUserCommand, UpdateUserAppDto>();
        CreateMap<DeleteUserCommand, DeleteUserAppDto>();
        CreateMap<ChangePasswordUserCommand, ChangePasswordUserAppDto>();
    }
}