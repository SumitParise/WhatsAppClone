using System.Collections.Generic;
using System.Threading.Tasks;

namespace WhatsAppClone.Application.Interfaces;

public interface IRedisCacheService
{
    Task SetUserOnlineAsync(string userId, string connectionId);
    Task SetUserOfflineAsync(string userId, string connectionId);
    Task<bool> IsUserOnlineAsync(string userId);
    Task<IEnumerable<string>> GetUserConnectionsAsync(string userId);
    Task<IEnumerable<string>> GetOnlineUsersAsync();
}
