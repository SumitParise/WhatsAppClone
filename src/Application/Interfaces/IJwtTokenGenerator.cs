using System;
using WhatsAppClone.Domain.Entities;

namespace WhatsAppClone.Application.Interfaces;

public interface IJwtTokenGenerator
{
    string GenerateAccessToken(User user);
    string GenerateRefreshToken();
}
