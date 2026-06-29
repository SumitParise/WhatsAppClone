using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using WhatsAppClone.Application.Interfaces;
using WhatsAppClone.Domain.Entities;
using WhatsAppClone.Domain.Enums;

namespace WhatsAppClone.Persistence.Repositories;

public class MessageRepository : IMessageRepository
{
    private readonly ApplicationDbContext _context;

    public MessageRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Message?> GetByIdAsync(Guid id)
    {
        return await _context.Messages
            .Include(m => m.Sender)
            .Include(m => m.Reactions)
            .FirstOrDefaultAsync(m => m.Id == id);
    }

    public async Task<IEnumerable<Message>> GetChatMessagesAsync(Guid chatId, int skip, int take)
    {
        return await _context.Messages
            .Include(m => m.Sender)
            .Include(m => m.Reactions)
            .Include(m => m.ParentMessage)
            .Where(m => m.ChatId == chatId)
            .OrderByDescending(m => m.CreatedAt)
            .Skip(skip)
            .Take(take)
            .OrderBy(m => m.CreatedAt)
            .ToListAsync();
    }

    public async Task<int> GetUnreadCountAsync(Guid chatId, Guid userId)
    {
        return await _context.Messages
            .CountAsync(m => m.ChatId == chatId && m.SenderId != userId && m.Status != MessageStatus.Read);
    }

    public async Task AddAsync(Message message)
    {
        await _context.Messages.AddAsync(message);
    }

    public void Update(Message message)
    {
        _context.Messages.Update(message);
    }

    public async Task AddReactionAsync(MessageReaction reaction)
    {
        await _context.MessageReactions.AddAsync(reaction);
    }

    public void RemoveReaction(MessageReaction reaction)
    {
        _context.MessageReactions.Remove(reaction);
    }

    public async Task<MessageReaction?> GetReactionAsync(Guid messageId, Guid userId)
    {
        return await _context.MessageReactions
            .FirstOrDefaultAsync(mr => mr.MessageId == messageId && mr.UserId == userId);
    }
}
