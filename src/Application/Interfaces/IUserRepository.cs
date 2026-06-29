using System;
using System.Threading.Tasks;
using WhatsAppClone.Domain.Entities;

namespace WhatsAppClone.Application.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id);
    Task<User?> GetByEmailAsync(string email);
    Task<User?> GetByUsernameAsync(string username);
    Task<User?> GetByPhoneAsync(string phone);
    Task<User?> GetByRefreshTokenAsync(string token);
    Task AddAsync(User user);
    void Update(User user);
}
