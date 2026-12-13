using FluentValidation;
using TaskManagement.Application.Extentions;
using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Types.Application;

namespace TaskManagement.Application.Features.Task.Command.CreateTask;
public class CreateTaskValidator
    : AbstractValidator<CreateTaskCommand>
{
    public CreateTaskValidator()
    {
        RuleFor(x => x.UserId).ValidateId();

        RuleFor(x => x.ProjId).ValidateId();

        RuleFor(x => x.TaskName).NotEmpty().WithMessage("نام تسک نمیتواند خالی باشد!")
            .MaximumLength(50).WithMessage("نام تسک نمیتواند بیشتر از 50 کاراکتر باشد!");

        RuleFor(x => x.TaskDescription).NotEmpty().WithMessage("توضیحات تسک نمیتواند خالی باشد!")
            .MaximumLength(150).WithMessage("توضیحات تسک نمیتواند بیشتر از 150 کاراکتر باشد!");

        RuleFor(x => x.TaskType).NotEmpty().WithMessage("مقدار نوع تسک نمیتواند خالی باشد!")
            .IsInEnum().WithMessage("مقدار نوع تسک نامعتبر است!");

        RuleFor(x => x.Priority).IsInEnum().WithMessage("مقدار اولویت تسک نامعتبر است!");

        RuleFor(x => x.TaskDeadLine).NotEmpty().WithMessage("زمان پایان تسک نمیتواند خالی باشد!")
            .GreaterThan(DateTime.Now).WithMessage("زمان پایان تسک نامعتبر است!");

        RuleFor(x => x.UserIds).NotNull().WithMessage("حداقل یک مسئول برای تسک انتخاب کنید!")
            .Must(x => x is { Count: > 0 }).WithMessage("حداقل یک مسئول برای تسک انتخاب کنید!");

        When(x => x.UserIds is { Count: > 0 }, () =>
        {
            RuleFor(x => x.UserIds).Must(x => x!.Distinct().Count() == x!.Count)
                .WithMessage("آیدی تکراری در لیست وجود دارد!");

            RuleForEach(x => x.UserIds).ValidateId();

            When(x => x.TaskType == TaskType.Single, () =>
            {
                RuleFor(x => x.UserIds).Must(x => x!.Count == 1)
                    .WithMessage("تسک منفرد باید فقط به یک نفر اختصاص داده شود!");
            });

            When(x => x.TaskType == TaskType.Group, () =>
            {
                RuleFor(x => x.UserIds).Must(x => x!.Count <= 5)
                    .WithMessage("تسک گروهی را نمیتوان به بیشتر از 5 نفر اختصاص داد!");
            });
        });
    }
}
