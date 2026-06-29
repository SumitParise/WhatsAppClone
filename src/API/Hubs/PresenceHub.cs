using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using WhatsAppClone.Application.Interfaces;

namespace WhatsAppClone.API.Hubs;

[Authorize]
public class PresenceHub : Hub
{
    private readonly IRedisCacheService _redisCache;
    private readonly IUnitOfWork _unitOfWork;

    public PresenceHub(IRedisCacheService redisCache, IUnitOfWork unitOfWork)
    {
        _redisCache = redisCache;
        _unitOfWork = unitOfWork;
    }

    public override async Task OnConnectedAsync()
    {
        var userIdString = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (Guid.TryParse(userIdString, out var userId))
        {
            var connectionId = Context.ConnectionId;
            
            await _redisCache.SetUserOnlineAsync(userIdString, connectionId);

            var user = await _unitOfWork.Users.GetByIdAsync(userId);
            if (user != null)
            {
                user.Status = "Online";
                _unitOfWork.Users.Update(user);
                await _unitOfWork.SaveChangesAsync();
            }

            await Clients.Others.SendAsync("UserPresenceChanged", userId, "Online", null);
        }

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userIdString = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (Guid.TryParse(userIdString, out var userId))
        {
            var connectionId = Context.ConnectionId;
            
            await _redisCache.SetUserOfflineAsync(userIdString, connectionId);

            var isOnline = await _redisCache.IsUserOnlineAsync(userIdString);
            if (!isOnline)
            {
                var lastSeen = DateTime.UtcNow;
                
                var user = await _unitOfWork.Users.GetByIdAsync(userId);
                if (user != null)
                {
                    user.Status = "Offline";
                    user.LastSeen = lastSeen;
                    _unitOfWork.Users.Update(user);
                    await _unitOfWork.SaveChangesAsync();
                }

                await Clients.Others.SendAsync("UserPresenceChanged", userId, "Offline", lastSeen);
            }
        }

        await base.OnDisconnectedAsync(exception);
    }
}
