using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WhatsAppClone.Application.DTOs;
using WhatsAppClone.Application.Features.Chats.Commands.CreateChat;
using WhatsAppClone.Application.Features.Chats.Queries.GetChats;

namespace WhatsAppClone.API.Controllers;

[Authorize]
public class ChatsController : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ChatDto>>> GetChats()
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId))
        {
            return Unauthorized();
        }

        var query = new GetChatsQuery(userId);
        var result = await Mediator.Send(query);
        return Ok(result);
    }

    [HttpPost]
    public async Task<ActionResult<ChatDto>> CreateChat(CreateChatRequest request)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId))
        {
            return Unauthorized();
        }

        var command = new CreateChatCommand(
            userId,
            request.TargetUserId,
            request.Name,
            request.IsGroup,
            request.GroupDescription,
            request.GroupAvatarUrl,
            request.MemberIds
        );

        var result = await Mediator.Send(command);
        return Ok(result);
    }
}

public class CreateChatRequest
{
    public Guid? TargetUserId { get; set; }
    public string? Name { get; set; }
    public bool IsGroup { get; set; }
    public string? GroupDescription { get; set; }
    public string? GroupAvatarUrl { get; set; }
    public List<Guid>? MemberIds { get; set; }
}
