using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;
using WhatsAppClone.Application.Interfaces;

namespace WhatsAppClone.Infrastructure.Cache;

public class RedisCacheService : IRedisCacheService
{
    private readonly ILogger<RedisCacheService> _logger;
    private readonly ConnectionMultiplexer? _redis;
    private readonly IDatabase? _db;
    
    private static readonly ConcurrentDictionary<string, HashSet<string>> MemoryCache = new();
    private readonly bool _useMemoryFallback;

    public RedisCacheService(IConfiguration configuration, ILogger<RedisCacheService> logger)
    {
        _logger = logger;
        var connectionString = configuration["Redis:ConnectionString"] ?? "localhost:6379";
        
        try
        {
            var options = ConfigurationOptions.Parse(connectionString);
            options.ConnectRetry = 2;
            options.ConnectTimeout = 2000;
            options.AbortOnConnectFail = false;
            
            _redis = ConnectionMultiplexer.Connect(options);
            _db = _redis.GetDatabase();
            _logger.LogInformation("Connected to Redis successfully.");
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to connect to Redis. Falling back to in-memory cache.");
            _useMemoryFallback = true;
        }
    }

    private string GetConnectionsKey(string userId) => $"user:{userId}:connections";
    private const string OnlineUsersKey = "online_users";

    public async Task SetUserOnlineAsync(string userId, string connectionId)
    {
        if (_useMemoryFallback || _db == null)
        {
            MemoryCache.AddOrUpdate(userId, 
                new HashSet<string> { connectionId }, 
                (_, list) => { lock (list) { list.Add(connectionId); } return list; });
            return;
        }

        try
        {
            await _db.SetAddAsync(GetConnectionsKey(userId), connectionId);
            await _db.SetAddAsync(OnlineUsersKey, userId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Redis error during SetUserOnlineAsync. Using fallback.");
            MemoryCache.AddOrUpdate(userId, 
                new HashSet<string> { connectionId }, 
                (_, list) => { lock (list) { list.Add(connectionId); } return list; });
        }
    }

    public async Task SetUserOfflineAsync(string userId, string connectionId)
    {
        if (_useMemoryFallback || _db == null)
        {
            if (MemoryCache.TryGetValue(userId, out var list))
            {
                lock (list)
                {
                    list.Remove(connectionId);
                }
                if (list.Count == 0)
                {
                    MemoryCache.TryRemove(userId, out _);
                }
            }
            return;
        }

        try
        {
            await _db.SetRemoveAsync(GetConnectionsKey(userId), connectionId);
            
            var hasConnections = await _db.KeyExistsAsync(GetConnectionsKey(userId)) && 
                                 await _db.SetLengthAsync(GetConnectionsKey(userId)) > 0;
            
            if (!hasConnections)
            {
                await _db.SetRemoveAsync(OnlineUsersKey, userId);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Redis error during SetUserOfflineAsync. Using fallback.");
            if (MemoryCache.TryGetValue(userId, out var list))
            {
                lock (list) { list.Remove(connectionId); }
                if (list.Count == 0) MemoryCache.TryRemove(userId, out _);
            }
        }
    }

    public async Task<bool> IsUserOnlineAsync(string userId)
    {
        if (_useMemoryFallback || _db == null)
        {
            return MemoryCache.ContainsKey(userId);
        }

        try
        {
            return await _db.SetContainsAsync(OnlineUsersKey, userId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Redis error during IsUserOnlineAsync. Using fallback.");
            return MemoryCache.ContainsKey(userId);
        }
    }

    public async Task<IEnumerable<string>> GetUserConnectionsAsync(string userId)
    {
        if (_useMemoryFallback || _db == null)
        {
            if (MemoryCache.TryGetValue(userId, out var list))
            {
                lock (list) { return list.ToList(); }
            }
            return Enumerable.Empty<string>();
        }

        try
        {
            var members = await _db.SetMembersAsync(GetConnectionsKey(userId));
            return members.Select(m => m.ToString());
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Redis error during GetUserConnectionsAsync. Using fallback.");
            if (MemoryCache.TryGetValue(userId, out var list))
            {
                lock (list) { return list.ToList(); }
            }
            return Enumerable.Empty<string>();
        }
    }

    public async Task<IEnumerable<string>> GetOnlineUsersAsync()
    {
        if (_useMemoryFallback || _db == null)
        {
            return MemoryCache.Keys.ToList();
        }

        try
        {
            var members = await _db.SetMembersAsync(OnlineUsersKey);
            return members.Select(m => m.ToString());
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Redis error during GetOnlineUsersAsync. Using fallback.");
            return MemoryCache.Keys.ToList();
        }
    }
}
