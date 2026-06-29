using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.SignalR;
using WhatsAppClone.API.Hubs;
using WhatsAppClone.Application.DTOs;
using WhatsAppClone.Application.Interfaces;

namespace WhatsAppClone.API.Services;

public class SignalRService : ISignalRService
{
    private readonly IHubContext<ChatHub> _chatHubContext;
    private readonly IHubContext<PresenceHub> _presenceHubContext;

    public SignalRService(
        IHubContext<ChatHub> chatHubContext,
        IHubContext<PresenceHub> presenceHubContext)
    {
        _chatHubContext = chatHubContext;
        _presenceHubContext = presenceHubContext;
    }

    public async Task BroadcastMessageAsync(Guid chatId, MessageDto message)
    {
        await _chatHubContext.Clients.Group($"chat_{chatId}").SendAsync("ReceiveMessage", chatId, message);
    }

    public async Task BroadcastTypingAsync(Guid chatId, Guid userId, bool isTyping)
    {
        await _chatHubContext.Clients.Group($"chat_{chatId}").SendAsync("UserTyping", chatId, userId, isTyping);
    }

    public async Task BroadcastPresenceAsync(Guid userId, string status, DateTime? lastSeen)
    {
        await _presenceHubContext.Clients.All.SendAsync("UserPresenceChanged", userId, status, lastSeen);
    }

    public async Task BroadcastMessageStatusAsync(Guid chatId, Guid messageId, string status)
    {
        await _chatHubContext.Clients.Group($"chat_{chatId}").SendAsync("MessageStatusChanged", chatId, messageId, status);
    }

    public async Task BroadcastReactionAsync(Guid chatId, Guid messageId, ReactionDto reaction)
    {
        await _chatHubContext.Clients.Group($"chat_{chatId}").SendAsync("MessageReactionChanged", chatId, messageId, reaction);
    }
}
