using System;
using System.Collections.Generic;

namespace WhatsAppClone.Domain.Entities;

public class Chat
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty; // Group name (empty for direct chats)
    public bool IsGroup { get; set; }
    public string GroupDescription { get; set; } = string.Empty;
    public string GroupAvatarUrl { get; set; } = string.Empty;
    public Guid? CreatedById { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual User? CreatedBy { get; set; }
    public virtual ICollection<ChatMember> Members { get; set; } = new List<ChatMember>();
    public virtual ICollection<Message> Messages { get; set; } = new List<Message>();
}
