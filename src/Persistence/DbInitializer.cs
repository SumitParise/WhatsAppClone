using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using WhatsAppClone.Application.Interfaces;
using WhatsAppClone.Domain.Entities;
using WhatsAppClone.Domain.Enums;

namespace WhatsAppClone.Persistence;

public static class DbInitializer
{
    public static async Task SeedAsync(ApplicationDbContext context, IPasswordHasher passwordHasher)
    {
        // Apply migrations automatically
        await context.Database.MigrateAsync();

        if (await context.Users.AnyAsync())
        {
            return; // DB already seeded
        }

        var passwordHash = passwordHasher.Hash("Password123!");

        // 1. Seed Users
        var users = new[]
        {
            new User
            {
                Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                Username = "alice",
                Email = "alice@whatsapp.com",
                Phone = "+1234567890",
                PasswordHash = passwordHash,
                Bio = "Product Owner @ WhatsApp",
                AvatarUrl = "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
                Status = "Offline",
                LastSeen = DateTime.UtcNow.AddMinutes(-5)
            },
            new User
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                Username = "bob",
                Email = "bob@whatsapp.com",
                Phone = "+1987654321",
                PasswordHash = passwordHash,
                Bio = "Software Architect. Let's code!",
                AvatarUrl = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
                Status = "Offline",
                LastSeen = DateTime.UtcNow.AddMinutes(-10)
            },
            new User
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
                Username = "charlie",
                Email = "charlie@whatsapp.com",
                Phone = "+1122334455",
                PasswordHash = passwordHash,
                Bio = "UI/UX Designer. Pixel perfect is life.",
                AvatarUrl = "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150",
                Status = "Offline",
                LastSeen = DateTime.UtcNow.AddMinutes(-30)
            },
            new User
            {
                Id = Guid.Parse("44444444-4444-4444-4444-444444444444"),
                Username = "diana",
                Email = "diana@whatsapp.com",
                Phone = "+1555666777",
                PasswordHash = passwordHash,
                Bio = "DevOps Engineer. Docker all the things.",
                AvatarUrl = "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150",
                Status = "Offline",
                LastSeen = DateTime.UtcNow.AddHours(-2)
            },
            new User
            {
                Id = Guid.Parse("55555555-5555-5555-5555-555555555555"),
                Username = "ethan",
                Email = "ethan@whatsapp.com",
                Phone = "+1999888777",
                PasswordHash = passwordHash,
                Bio = "QA Engineer. Testing, testing...",
                AvatarUrl = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
                Status = "Offline",
                LastSeen = DateTime.UtcNow.AddHours(-5)
            }
        };

        await context.Users.AddRangeAsync(users);

        // 2. Seed User Settings
        foreach (var user in users)
        {
            context.UserSettings.Add(new UserSetting
            {
                UserId = user.Id,
                Theme = "light",
                NotificationsEnabled = true,
                PrivacyLastSeen = "everyone",
                PrivacyProfilePhoto = "everyone",
                PrivacyStatus = "everyone"
            });
        }

        // 3. Seed a Group Chat
        var groupChat = new Chat
        {
            Id = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
            Name = "WhatsApp Devs Group",
            IsGroup = true,
            GroupDescription = "Official WhatsApp Clone Development Team",
            GroupAvatarUrl = "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150",
            CreatedById = users[0].Id,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        await context.Chats.AddAsync(groupChat);

        // 4. Seed Group Members
        var members = new[]
        {
            new ChatMember { ChatId = groupChat.Id, UserId = users[0].Id, Role = ChatRole.Admin },
            new ChatMember { ChatId = groupChat.Id, UserId = users[1].Id, Role = ChatRole.Member },
            new ChatMember { ChatId = groupChat.Id, UserId = users[2].Id, Role = ChatRole.Member }
        };

        await context.ChatMembers.AddRangeAsync(members);

        // 5. Seed initial messages
        var messages = new[]
        {
            new Message
            {
                Id = Guid.NewGuid(),
                ChatId = groupChat.Id,
                SenderId = users[0].Id,
                Content = "Welcome to the WhatsApp Clone Dev Team chat!",
                Type = MessageType.Text,
                Status = MessageStatus.Read,
                CreatedAt = DateTime.UtcNow.AddHours(-1)
            },
            new Message
            {
                Id = Guid.NewGuid(),
                ChatId = groupChat.Id,
                SenderId = users[1].Id,
                Content = "Thanks Alice! Excited to start building with Clean Architecture and React.",
                Type = MessageType.Text,
                Status = MessageStatus.Read,
                CreatedAt = DateTime.UtcNow.AddMinutes(-45)
            },
            new Message
            {
                Id = Guid.NewGuid(),
                ChatId = groupChat.Id,
                SenderId = users[2].Id,
                Content = "Hey everyone! The design is looking great. I'll make sure it looks pixel perfect.",
                Type = MessageType.Text,
                Status = MessageStatus.Read,
                CreatedAt = DateTime.UtcNow.AddMinutes(-30)
            }
        };

        await context.Messages.AddRangeAsync(messages);

        await context.SaveChangesAsync();
    }
}
