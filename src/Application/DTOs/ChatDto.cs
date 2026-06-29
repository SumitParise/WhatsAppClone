using System;
using System.Collections.Generic;

namespace WhatsAppClone.Application.DTOs;

public class ChatDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsGroup { get; set; }
    public string GroupDescription { get; set; } = string.Empty;
    public string GroupAvatarUrl { get; set; } = string.Empty;
    public Guid? CreatedById { get; set; }
    public DateTime UpdatedAt { get; set; }

    // Per-user membership variables
    public string Role { get; set; } = "Member";
    public bool IsArchived { get; set; }
    public bool IsPinned { get; set; }
    public bool IsMuted { get; set; }

    // Aggregations
    public int UnreadCount { get; set; }
    public MessageDto? LastMessage { get; set; }
    
    public List<UserDto> Members { get; set; } = new();
}
