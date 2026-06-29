using System;
using System.Collections.Generic;

namespace WhatsAppClone.Domain.Entities;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Bio { get; set; } = "Hey there! I am using WhatsApp.";
    public string AvatarUrl { get; set; } = string.Empty;
    
    // Presence
    public string Status { get; set; } = "Offline"; // Online, Offline
    public DateTime? LastSeen { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual UserSetting? Settings { get; set; }
    public virtual ICollection<ChatMember> ChatMemberships { get; set; } = new List<ChatMember>();
    public virtual ICollection<Message> Messages { get; set; } = new List<Message>();
    public virtual ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
    public virtual ICollection<UserSession> Sessions { get; set; } = new List<UserSession>();
    public virtual ICollection<MessageReaction> Reactions { get; set; } = new List<MessageReaction>();
}
