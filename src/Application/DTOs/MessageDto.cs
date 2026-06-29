using System;
using System.Collections.Generic;
using WhatsAppClone.Domain.Enums;

namespace WhatsAppClone.Application.DTOs;

public class MessageDto
{
    public Guid Id { get; set; }
    public Guid ChatId { get; set; }
    public Guid SenderId { get; set; }
    public string SenderName { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public MessageType Type { get; set; }
    public MessageStatus Status { get; set; }
    
    public string? FileUrl { get; set; }
    public string? FileName { get; set; }
    public long? FileSize { get; set; }

    public Guid? ParentMessageId { get; set; }
    public string? ParentMessageContent { get; set; }
    public bool IsEdited { get; set; }
    public bool IsDeleted { get; set; }
    
    public DateTime CreatedAt { get; set; }
    
    public List<ReactionDto> Reactions { get; set; } = new();
}
