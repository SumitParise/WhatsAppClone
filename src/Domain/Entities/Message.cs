using System;
using System.Collections.Generic;
using WhatsAppClone.Domain.Enums;

namespace WhatsAppClone.Domain.Entities;

public class Message
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ChatId { get; set; }
    public Guid SenderId { get; set; }
    public string Content { get; set; } = string.Empty;
    public MessageType Type { get; set; } = MessageType.Text;
    public MessageStatus Status { get; set; } = MessageStatus.Sent;
    
    // File upload support
    public string? FileUrl { get; set; }
    public string? FileName { get; set; }
    public long? FileSize { get; set; }

    // Relationships & Modifications
    public Guid? ParentMessageId { get; set; }
    public bool IsEdited { get; set; }
    public bool IsDeleted { get; set; } // Flagged when deleted for everyone
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual Chat Chat { get; set; } = null!;
    public virtual User Sender { get; set; } = null!;
    public virtual Message? ParentMessage { get; set; }
    public virtual ICollection<Message> Replies { get; set; } = new List<Message>();
    public virtual ICollection<MessageReaction> Reactions { get; set; } = new List<MessageReaction>();
}
