using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.TaskInfo;

namespace TaskManagement.Application.Features.TaskInfo.Query.GetTaskInfoById;
public record GetTaskInfoByIdQuery(long TaskInfoId, long UserId)
    : IRequest<TaskInfoDetailsDto>;