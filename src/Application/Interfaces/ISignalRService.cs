using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using WhatsAppClone.Application.DTOs;

namespace WhatsAppClone.Application.Interfaces;

public interface ISignalRService
{
    Task BroadcastMessageAsync(Guid chatId, MessageDto message);
    Task BroadcastTypingAsync(Guid chatId, Guid userId, bool isTyping);
    Task BroadcastPresenceAsync(Guid userId, string status, DateTime? lastSeen);
    Task BroadcastMessageStatusAsync(Guid chatId, Guid messageId, string status);
    Task BroadcastReactionAsync(Guid chatId, Guid messageId, ReactionDto reaction);
}
