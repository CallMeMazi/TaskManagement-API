using TaskManagement.Domain.Utilities.Exceptions;

namespace TaskManagement.Domain.Entities.BaseEntities;
public class TaskAssignment : BaseEntity
{
    public long TaskId { get; private set; }
    public long UserId { get; private set; }
    public long ProjId { get; private set; }
    public byte TotalTimeSpent { get; private set; }
    public byte StartTaskCount { get; private set; }
    public bool IsInProgress { get; private set; } = false;
    public DateTime? LastStartedAt { get; private set; }

    #region Navigation Prop

    public Task Task { get; private set; }
    public User User { get; private set; }
    public Project Project { get; private set; }
    public ICollection<TaskInfo> Info { get; private set; }

    #endregion

    private TaskAssignment() { }
    public TaskAssignment(long taskId, long userId, long projId)
    {
        ValidateTaskAssignmentCreating(taskId, userId, projId);

        TaskId = taskId;
        UserId = userId;
        ProjId = projId;
    }


    public void IncreaseTotalTimeSpent(byte totalTime)
    {
        if (totalTime <= 0)
            throw new DomainValidationFailureException("نمیتوانید کمتر از 0 ساعت به مجموع ساعت کاری این تسک اضافه کنید!");

        if (totalTime > 24)
            throw new DomainValidationFailureException("نمیتوانید بیشتر از 24 ساعت به مجموع ساعت کاری این تسک اضافه کنید!");

        TotalTimeSpent += totalTime;

        UpdatedAt = DateTime.Now;
    }
    public void IncreaseStartTaskCount()
    {
        StartTaskCount++;
    }
    public void ChangeTaskInProgress(bool isProgress)
    {
        if (IsInProgress == isProgress)
            throw new DomainLogicalException(isProgress ? "تسک در حال حاضر فعال است!" : "تسک در حال حاضر غیر فعال است!");

        IsInProgress = isProgress;

        if (isProgress)
        {
            LastStartedAt = DateTime.Now;
            IncreaseStartTaskCount();
        }
        else
        {
            var elapsedHours = (byte)Math.Clamp(
                (int)Math.Round((DateTime.Now - LastStartedAt!.Value).TotalHours),
                0,
                24
            );

            if (elapsedHours > 0)
                IncreaseTotalTimeSpent(elapsedHours);
        }

        UpdatedAt = DateTime.Now;
    }

    public void ValidateTaskAssignmentCreating(long taskId, long userId, long projectId)
    {
        var errorMessages = new List<string>();

        if (taskId <= 0)
            errorMessages.Add("آیدی تسک خالی است!");

        if (userId <= 0)
            errorMessages.Add("آیدی کاربر خالی است!");

        if (projectId <= 0)
            errorMessages.Add("آیدی پروژه خالی است!");

        if (errorMessages.Any())
            throw new DomainValidationFailureException("اطلاعات نامعتبر است!", errorMessages);
    }
}
