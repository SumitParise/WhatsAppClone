using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using WhatsAppClone.Application.Interfaces;
using WhatsAppClone.Domain.Entities;

namespace WhatsAppClone.Persistence.Repositories;

public class ChatRepository : IChatRepository
{
    private readonly ApplicationDbContext _context;

    public ChatRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Chat?> GetByIdAsync(Guid id)
    {
        return await _context.Chats.FindAsync(id);
    }

    public async Task<Chat?> GetChatWithMembersAsync(Guid id)
    {
        return await _context.Chats
            .Include(c => c.Members)
                .ThenInclude(m => m.User)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<IEnumerable<Chat>> GetUserChatsAsync(Guid userId)
    {
        return await _context.Chats
            .Include(c => c.Members)
                .ThenInclude(m => m.User)
            .Include(c => c.Messages.OrderByDescending(m => m.CreatedAt).Take(1))
            .Where(c => c.Members.Any(m => m.UserId == userId))
            .OrderByDescending(c => c.UpdatedAt)
            .ToListAsync();
    }

    public async Task<ChatMember?> GetChatMemberAsync(Guid chatId, Guid userId)
    {
        return await _context.ChatMembers
            .FirstOrDefaultAsync(cm => cm.ChatId == chatId && cm.UserId == userId);
    }

    public async Task AddAsync(Chat chat)
    {
        await _context.Chats.AddAsync(chat);
    }

    public void Update(Chat chat)
    {
        _context.Chats.Update(chat);
    }

    public void Remove(Chat chat)
    {
        _context.Chats.Remove(chat);
    }

    public async Task AddMemberAsync(ChatMember member)
    {
        await _context.ChatMembers.AddAsync(member);
    }

    public void RemoveMember(ChatMember member)
    {
        _context.ChatMembers.Remove(member);
    }

    public async Task<bool> IsMemberAsync(Guid chatId, Guid userId)
    {
        return await _context.ChatMembers
            .AnyAsync(cm => cm.ChatId == chatId && cm.UserId == userId);
    }
}
