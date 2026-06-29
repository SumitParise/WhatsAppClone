using System;
using WhatsAppClone.Domain.Enums;

namespace WhatsAppClone.Domain.Entities;

public class ChatMember
{
    public Guid ChatId { get; set; }
    public Guid UserId { get; set; }
    public ChatRole Role { get; set; } = ChatRole.Member;
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    
    // Per-user flags for chats
    public bool IsArchived { get; set; }
    public bool IsPinned { get; set; }
    public bool IsMuted { get; set; }

    // Navigation properties
    public virtual Chat Chat { get; set; } = null!;
    public virtual User User { get; set; } = null!;
}
