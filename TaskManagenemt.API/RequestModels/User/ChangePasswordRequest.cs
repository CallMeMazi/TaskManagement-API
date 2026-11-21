namespace TaskManagenemt.API.RequestModels.User;

public record ChangePasswordRequest(
    string OldPassword,
    string NewPassword,
    string ConfirmPassword
);
