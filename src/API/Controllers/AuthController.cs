using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using WhatsAppClone.Application.DTOs;
using WhatsAppClone.Application.Features.Auth.Commands.Login;
using WhatsAppClone.Application.Features.Auth.Commands.Logout;
using WhatsAppClone.Application.Features.Auth.Commands.RefreshToken;
using WhatsAppClone.Application.Features.Auth.Commands.Register;

namespace WhatsAppClone.API.Controllers;

public class AuthController : BaseApiController
{
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponseDto>> Register(RegisterCommand command)
    {
        return await Mediator.Send(command);
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login(LoginCommand command)
    {
        return await Mediator.Send(command);
    }

    [HttpPost("refresh")]
    public async Task<ActionResult<AuthResponseDto>> Refresh(RefreshTokenCommand command)
    {
        return await Mediator.Send(command);
    }

    [HttpPost("logout")]
    public async Task<ActionResult<bool>> Logout(LogoutCommand command)
    {
        return await Mediator.Send(command);
    }
}
