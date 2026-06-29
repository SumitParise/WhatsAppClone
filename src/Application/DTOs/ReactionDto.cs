using System;

namespace WhatsAppClone.Application.DTOs;

public class ReactionDto
{
    public Guid UserId { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Reaction { get; set; } = string.Empty;
}
