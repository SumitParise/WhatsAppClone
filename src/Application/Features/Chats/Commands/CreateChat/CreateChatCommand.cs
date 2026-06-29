using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using FluentValidation;
using MediatR;
using WhatsAppClone.Application.DTOs;
using WhatsAppClone.Application.Interfaces;
using WhatsAppClone.Domain.Entities;
using WhatsAppClone.Domain.Enums;

namespace WhatsAppClone.Application.Features.Chats.Commands.CreateChat;

public record CreateChatCommand(
    Guid CreatorId,
    Guid? TargetUserId,
    string? Name,
    bool IsGroup,
    string? GroupDescription,
    string? GroupAvatarUrl,
    List<Guid>? MemberIds) : IRequest<ChatDto>;

public class CreateChatCommandValidator : AbstractValidator<CreateChatCommand>
{
    public CreateChatCommandValidator()
    {
        RuleFor(x => x.CreatorId).NotEmpty();
        
        When(x => !x.IsGroup, () =>
        {
            RuleFor(x => x.TargetUserId).NotEmpty();
        });

        When(x => x.IsGroup, () =>
        {
            RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
            RuleFor(x => x.MemberIds).NotEmpty();
        });
    }
}

public class CreateChatCommandHandler : IRequestHandler<CreateChatCommand, ChatDto>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public CreateChatCommandHandler(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    public async Task<ChatDto> Handle(CreateChatCommand request, CancellationToken cancellationToken)
    {
        if (!request.IsGroup)
        {
            var targetUserId = request.TargetUserId!.Value;

            var existingChats = await _unitOfWork.Chats.GetUserChatsAsync(request.CreatorId);
            var existing1To1 = existingChats.FirstOrDefault(c => !c.IsGroup && c.Members.Any(m => m.UserId == targetUserId));
            
            if (existing1To1 != null)
            {
                var fullChat = await _unitOfWork.Chats.GetChatWithMembersAsync(existing1To1.Id);
                return _mapper.Map<ChatDto>(fullChat ?? existing1To1);
            }

            var newChat = new Chat
            {
                IsGroup = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            await _unitOfWork.Chats.AddAsync(newChat);

            var creatorMember = new ChatMember { ChatId = newChat.Id, UserId = request.CreatorId, Role = ChatRole.Member };
            var targetMember = new ChatMember { ChatId = newChat.Id, UserId = targetUserId, Role = ChatRole.Member };

            await _unitOfWork.Chats.AddMemberAsync(creatorMember);
            await _unitOfWork.Chats.AddMemberAsync(targetMember);

            await _unitOfWork.SaveChangesAsync();

            var mappedChat = await _unitOfWork.Chats.GetChatWithMembersAsync(newChat.Id);
            return _mapper.Map<ChatDto>(mappedChat);
        }
        else
        {
            var newGroup = new Chat
            {
                IsGroup = true,
                Name = request.Name ?? "New Group",
                GroupDescription = request.GroupDescription ?? string.Empty,
                GroupAvatarUrl = request.GroupAvatarUrl ?? string.Empty,
                CreatedById = request.CreatorId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            await _unitOfWork.Chats.AddAsync(newGroup);

            var adminMember = new ChatMember { ChatId = newGroup.Id, UserId = request.CreatorId, Role = ChatRole.Admin };
            await _unitOfWork.Chats.AddMemberAsync(adminMember);

            if (request.MemberIds != null)
            {
                foreach (var memberId in request.MemberIds.Where(id => id != request.CreatorId))
                {
                    var groupMember = new ChatMember { ChatId = newGroup.Id, UserId = memberId, Role = ChatRole.Member };
                    await _unitOfWork.Chats.AddMemberAsync(groupMember);
                }
            }

            await _unitOfWork.SaveChangesAsync();

            var mappedGroup = await _unitOfWork.Chats.GetChatWithMembersAsync(newGroup.Id);
            return _mapper.Map<ChatDto>(mappedGroup);
        }
    }
}
