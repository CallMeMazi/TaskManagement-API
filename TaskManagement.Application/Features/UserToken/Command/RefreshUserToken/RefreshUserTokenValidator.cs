using FluentValidation;
using TaskManagement.Application.Extentions;

namespace TaskManagement.Application.Features.UserToken.Command.RefreshUserToken;
public class RefreshUserTokenValidator
    : AbstractValidator<RefreshUserTokenCommand>
{
    public RefreshUserTokenValidator()
    {
        RuleFor(x => x.RefreshToken).NotEmpty().WithMessage("The refresh token can not be empty!")
            .MaximumLength(2048).WithMessage("The length of the refresh token must be less then 2048!");

        RuleFor(x => x.DeviceId).ValidateDeviceId();
    }
}
