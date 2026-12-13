using TaskManagement.Common.Helpers;
using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.Domain.Enums.Types.Application;
using TaskManagement.Domain.Utilities.Exceptions;

namespace TaskManagement.Domain.Entities.BaseEntities;
public class Task : BaseEntity
{
    public long ProjId { get; private set; }
    public long CreatorId { get; private set; }
    public string TaskName { get; private set; }
    public string TaskDescription { get; private set; }
    public bool IsActive { get; private set; } = true;
    public TaskType TaskType { get; private set; }
    public TaskStatusType TaskStatus { get; private set; } = TaskStatusType.InProgress;
    public TaskPriority Priority { get; private set; } = TaskPriority.Medium;
    public DateTime TaskDeadline { get; private set; }
    public byte TaskProgress { get; private set; }
    public byte[] RowVersion { get; private set; }

    #region Navigation Prop

    public Project Project { get; private set; }
    public User Creator { get; private set; }
    public ICollection<TaskAssignment> Members { get; private set; }
    public ICollection<TaskInfo> Info { get; private set; }

    #endregion


    private Task() { }
    public Task(long projId, long creatorId, string taskName
        , string taskDescription, TaskType taskType, DateTime taskDeadline,
        TaskPriority priority = TaskPriority.Medium)
    {
        ValidateTaskCreating(projId, creatorId, taskName, taskDescription, taskDeadline);

        ProjId = projId;
        CreatorId = creatorId;
        TaskName = taskName;
        TaskDescription = taskDescription;
        TaskType = taskType;
        TaskDeadline = taskDeadline;
        Priority = priority;
    }


    public void UpdateTask(string taskName, string taskDescription, DateTime taskDeadline)
    {
        ValidateTaskUpdating(taskName, taskDescription, taskDeadline);

        TaskName = taskName;
        TaskDescription = taskDescription;
        TaskDeadline = taskDeadline;

        UpdatedAt = DateTime.Now;
    }
    public void ChangeTaskActivity(bool activity)
    {
        if (TaskStatus == TaskStatusType.Cancel)
            throw new DomainLogicalException("تسک کنسل شده، نمیتوانید وضعیت آن را تغییر دهید!");

        if (TaskStatus == TaskStatusType.Dead)
            throw new DomainLogicalException("زمان تسک به اتمام رسیده، نمیتوانید وضعیت آن را تغییر دهید!");

        if (TaskStatus == TaskStatusType.Finished)
            throw new DomainLogicalException("تسک به پایان رسیده، نمیتوانید وضعیت آن را تغییر دهید!");

        if (IsActive == activity)
            throw new DomainLogicalException(IsActive ? "تسک در حال حاضر فعال است!" : "تسک در حال حاضر غیر فعال است!");

        IsActive = activity;

        UpdatedAt = DateTime.Now;
    }
    public void CancelTask()
    {
        if (TaskStatus == TaskStatusType.Cancel)
            throw new DomainLogicalException("تسک از قبل کنسل شده است!");

        if (TaskStatus == TaskStatusType.Dead)
            throw new DomainLogicalException("زمان تسک اتمام رسیده، نمیتوانید وضعیت آن را تغییر دهید!");

        if (TaskStatus == TaskStatusType.Finished)
            throw new DomainLogicalException("تسک به اتمام رسیده، نمیتوانید وضعیتت آن را تغییر دهید!");

        TaskStatus = TaskStatusType.Cancel;
        IsActive = false;

        UpdatedAt = DateTime.Now;
    }
    public void FinishTask()
    {
        if (TaskStatus == TaskStatusType.Finished)
            throw new DomainLogicalException("تسک از قبل تمام شده است!");

        if (TaskStatus == TaskStatusType.Dead)
            throw new DomainLogicalException("زمان تسک اتمام رسیده، نمیتوانید وضعیت آن را تغییر دهید!");

        if (TaskStatus == TaskStatusType.Cancel)
            throw new DomainLogicalException("تسک کنسل شده است، نمیتوانید وضعیتت آن را تغییر دهید!");

        TaskStatus = TaskStatusType.Finished;
        TaskProgress = 100;
        IsActive = false;

        UpdatedAt = DateTime.Now;
    }
    public void DeadTask()
    {
        if (TaskStatus == TaskStatusType.Finished)
            throw new DomainLogicalException("زمان تسک از قبل تمام شده است!");

        if (TaskDeadline <= DateTime.Now)
        {
            TaskStatus = TaskStatusType.Dead;
            IsActive = false;
            UpdatedAt = DateTime.Now;
        }
    }
    public void ChangeTaskProgress(byte progress)
    {
        if (!IsActive)
            throw new DomainLogicalException("تسک فعال نیست، نمیتوانید میزان پیشرفت را تغییر دهید!");

        if (TaskProgress == progress)
            return;

        if (progress <= 0 || progress > 100)
            throw new DomainValidationFailureException("نمیتوانید میزان پیشرفت را کمتر از 0 و بیشتر از 100 وارد کنید!");

        if (TaskProgress > progress)
            throw new DomainValidationFailureException("نمیتوانید میزان پیشرفت را کمتر از میزان فعلی اعمال کنید!");

        TaskProgress = progress;

        UpdatedAt = DateTime.Now;
    }
    public void ChangeTaskType()
    {
        TaskType = TaskType == TaskType.Single ? TaskType.Group : TaskType.Single;

        UpdatedAt = DateTime.Now;
    }
    public void ChangeTaskPriority(TaskPriority priority)
    {
        if (Priority == priority)
            return;

        if (!Enum.IsDefined(priority))
            throw new DomainValidationFailureException("مقدار اولویت تسک نامعتبر است!");

        if (TaskStatus is TaskStatusType.Cancel or TaskStatusType.Finished)
            throw new DomainValidationFailureException("نمیتوانید اولویت تسکی که به پایان رسیده را ویرایش کنید!");

        Priority = priority;

        UpdatedAt = DateTime.Now;
    }

    public void ValidateTaskCreating(long projId, long creatorId, string taskName
        , string taskDescription, DateTime taskDeadline)
    {
        var errorMessages = new List<string>();

        if (projId <= 0)
            errorMessages.Add("آیدی پروژه خالی است!");

        if (creatorId <= 0)
            errorMessages.Add("آیدی کاربر سازنده خالی است!");

        if (taskName.IsNullParameter())
            errorMessages.Add("نام تسک خالی است!");

        if (taskDescription.IsNullParameter())
            errorMessages.Add("توضیحات تسک خالی است!");

        if (taskDeadline.IsNullParameter())
            errorMessages.Add("مهلت پایان تسک خالی است!");

        if (taskDeadline <= DateTime.Now)
            errorMessages.Add("مهلت پایان تسک مربوط به گذشته است!");

        if (errorMessages.Any())
            throw new DomainValidationFailureException("اطلاعات نامعتبر است!", errorMessages);
    }
    public void ValidateTaskUpdating(string taskName, string taskDescription, DateTime taskDeadline)
    {
        var errorMessages = new List<string>();

        if (taskName.IsNullParameter())
            errorMessages.Add("نام تسک خالی است!");

        if (taskDescription.IsNullParameter())
            errorMessages.Add("توضیحات تسک خالی است!");

        if (taskDeadline.IsNullParameter())
            errorMessages.Add("مهلت پایان تسک خالی است!");

        if (taskDeadline <= DateTime.Now)
            errorMessages.Add("مهلت پایان تسک مربوط به گذشته است!");

        if (errorMessages.Any())
            throw new DomainValidationFailureException("اطلاعات نامعتبر است!", errorMessages);
    }
}
