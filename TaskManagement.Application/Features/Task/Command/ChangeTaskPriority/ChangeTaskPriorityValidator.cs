using FluentValidation;
using TaskManagement.Application.Extentions;

namespace TaskManagement.Application.Features.Task.Command.ChangeTaskPriority;

public class ChangeTaskPriorityValidator
    : AbstractValidator<ChangeTaskPriorityCommand>
{
    public ChangeTaskPriorityValidator()
    {
        RuleFor(x => x.UserId).ValidateId();

        RuleFor(x => x.TaskId).ValidateId();

        RuleFor(x => x.Priority).IsInEnum().WithMessage("مقدار اولویت تسک نامعتبر است!");
    }
}
