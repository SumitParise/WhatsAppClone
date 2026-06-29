using System;
using System.Threading.Tasks;
using WhatsAppClone.Application.Interfaces;
using WhatsAppClone.Persistence.Repositories;

namespace WhatsAppClone.Persistence;

public class UnitOfWork : IUnitOfWork
{
    private readonly ApplicationDbContext _context;
    private IUserRepository? _users;
    private IChatRepository? _chats;
    private IMessageRepository? _messages;

    public UnitOfWork(ApplicationDbContext context)
    {
        _context = context;
    }

    public IUserRepository Users => _users ??= new UserRepository(_context);
    public IChatRepository Chats => _chats ??= new ChatRepository(_context);
    public IMessageRepository Messages => _messages ??= new MessageRepository(_context);

    public async Task<int> SaveChangesAsync()
    {
        return await _context.SaveChangesAsync();
    }

    public void Dispose()
    {
        _context.Dispose();
        GC.SuppressFinalize(this);
    }
}
