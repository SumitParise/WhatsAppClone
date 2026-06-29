using System;

namespace WhatsAppClone.Domain.Entities;

public class UserSetting
{
    public Guid UserId { get; set; }
    public string Theme { get; set; } = "light"; // light, dark
    public bool NotificationsEnabled { get; set; } = true;
    
    // Privacy settings (everyone, contacts, nobody)
    public string PrivacyLastSeen { get; set; } = "everyone";
    public string PrivacyProfilePhoto { get; set; } = "everyone";
    public string PrivacyStatus { get; set; } = "everyone";

    public virtual User User { get; set; } = null!;
}
