using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using WhatsAppClone.Domain.Entities;

namespace WhatsAppClone.Application.Interfaces;

public interface IChatRepository
{
    Task<Chat?> GetByIdAsync(Guid id);
    Task<Chat?> GetChatWithMembersAsync(Guid id);
    Task<IEnumerable<Chat>> GetUserChatsAsync(Guid userId);
    Task<ChatMember?> GetChatMemberAsync(Guid chatId, Guid userId);
    Task AddAsync(Chat chat);
    void Update(Chat chat);
    void Remove(Chat chat);
    Task AddMemberAsync(ChatMember member);
    void RemoveMember(ChatMember member);
    Task<bool> IsMemberAsync(Guid chatId, Guid userId);
}
