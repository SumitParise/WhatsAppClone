using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using WhatsAppClone.Domain.Entities;

namespace WhatsAppClone.Application.Interfaces;

public interface IMessageRepository
{
    Task<Message?> GetByIdAsync(Guid id);
    Task<IEnumerable<Message>> GetChatMessagesAsync(Guid chatId, int skip, int take);
    Task<int> GetUnreadCountAsync(Guid chatId, Guid userId);
    Task AddAsync(Message message);
    void Update(Message message);
    Task AddReactionAsync(MessageReaction reaction);
    void RemoveReaction(MessageReaction reaction);
    Task<MessageReaction?> GetReactionAsync(Guid messageId, Guid userId);
}
