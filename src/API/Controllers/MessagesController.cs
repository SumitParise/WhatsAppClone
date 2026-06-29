using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WhatsAppClone.Application.DTOs;
using WhatsAppClone.Application.Features.Messages.Commands.SendMessage;
using WhatsAppClone.Application.Features.Messages.Queries.GetMessages;
using WhatsAppClone.Domain.Enums;

namespace WhatsAppClone.API.Controllers;

[Authorize]
public class MessagesController : BaseApiController
{
    [HttpGet("{chatId}")]
    public async Task<ActionResult<IEnumerable<MessageDto>>> GetMessages(Guid chatId, [FromQuery] int skip = 0, [FromQuery] int take = 50)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId))
        {
            return Unauthorized();
        }

        var query = new GetMessagesQuery(chatId, userId, skip, take);
        var result = await Mediator.Send(query);
        return Ok(result);
    }

    [HttpPost]
    public async Task<ActionResult<MessageDto>> SendMessage(SendMessageRequest request)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId))
        {
            return Unauthorized();
        }

        var command = new SendMessageCommand(
            request.ChatId,
            userId,
            request.Content,
            request.Type,
            request.FileUrl,
            request.FileName,
            request.FileSize,
            request.ParentMessageId
        );

        var result = await Mediator.Send(command);
        return Ok(result);
    }
}

public class SendMessageRequest
{
    public Guid ChatId { get; set; }
    public string Content { get; set; } = string.Empty;
    public MessageType Type { get; set; } = MessageType.Text;
    public string? FileUrl { get; set; }
    public string? FileName { get; set; }
    public long? FileSize { get; set; }
    public Guid? ParentMessageId { get; set; }
}
