using System;
using System.Threading.Tasks;

namespace WhatsAppClone.Application.Interfaces;

public interface IUnitOfWork : IDisposable
{
    IUserRepository Users { get; }
    IChatRepository Chats { get; }
    IMessageRepository Messages { get; }
    Task<int> SaveChangesAsync();
}
