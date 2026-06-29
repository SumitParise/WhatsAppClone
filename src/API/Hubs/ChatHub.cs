using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using WhatsAppClone.Application.Interfaces;

namespace WhatsAppClone.API.Hubs;

[Authorize]
public class ChatHub : Hub
{
    private readonly IUnitOfWork _unitOfWork;

    public ChatHub(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task JoinChat(string chatId)
    {
        var userIdString = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (Guid.TryParse(chatId, out var chatGuid) && Guid.TryParse(userIdString, out var userGuid))
        {
            var isMember = await _unitOfWork.Chats.IsMemberAsync(chatGuid, userGuid);
            if (isMember)
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, $"chat_{chatId}");
            }
        }
    }

    public async Task LeaveChat(string chatId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"chat_{chatId}");
    }

    public async Task SendTypingIndicator(string chatId, bool isTyping)
    {
        var userIdString = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (Guid.TryParse(chatId, out var chatGuid) && Guid.TryParse(userIdString, out var userGuid))
        {
            await Clients.Group($"chat_{chatId}").SendAsync("UserTyping", chatId, userGuid, isTyping);
        }
    }
}
