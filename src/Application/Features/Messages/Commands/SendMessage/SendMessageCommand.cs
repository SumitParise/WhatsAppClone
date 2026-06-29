using System;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using FluentValidation;
using MediatR;
using WhatsAppClone.Application.DTOs;
using WhatsAppClone.Application.Interfaces;
using WhatsAppClone.Domain.Entities;
using WhatsAppClone.Domain.Enums;

namespace WhatsAppClone.Application.Features.Messages.Commands.SendMessage;

public record SendMessageCommand(
    Guid ChatId,
    Guid SenderId,
    string Content,
    MessageType Type,
    string? FileUrl,
    string? FileName,
    long? FileSize,
    Guid? ParentMessageId) : IRequest<MessageDto>;

public class SendMessageCommandValidator : AbstractValidator<SendMessageCommand>
{
    public SendMessageCommandValidator()
    {
        RuleFor(x => x.ChatId).NotEmpty();
        RuleFor(x => x.SenderId).NotEmpty();
        RuleFor(x => x.Type).IsInEnum();
        
        When(x => x.Type == MessageType.Text, () =>
        {
            RuleFor(x => x.Content).NotEmpty();
        });
    }
}

public class SendMessageCommandHandler : IRequestHandler<SendMessageCommand, MessageDto>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ISignalRService _signalRService;
    private readonly IMapper _mapper;

    public SendMessageCommandHandler(IUnitOfWork unitOfWork, ISignalRService signalRService, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _signalRService = signalRService;
        _mapper = mapper;
    }

    public async Task<MessageDto> Handle(SendMessageCommand request, CancellationToken cancellationToken)
    {
        var isMember = await _unitOfWork.Chats.IsMemberAsync(request.ChatId, request.SenderId);
        if (!isMember)
        {
            throw new UnauthorizedAccessException("You cannot send messages to this chat.");
        }

        var message = new Message
        {
            ChatId = request.ChatId,
            SenderId = request.SenderId,
            Content = request.Content,
            Type = request.Type,
            Status = MessageStatus.Sent,
            FileUrl = request.FileUrl,
            FileName = request.FileName,
            FileSize = request.FileSize,
            ParentMessageId = request.ParentMessageId,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        var chat = await _unitOfWork.Chats.GetByIdAsync(request.ChatId);
        if (chat != null)
        {
            chat.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Chats.Update(chat);
        }

        await _unitOfWork.Messages.AddAsync(message);
        await _unitOfWork.SaveChangesAsync();

        var fullMessage = await _unitOfWork.Messages.GetByIdAsync(message.Id);
        var messageDto = _mapper.Map<MessageDto>(fullMessage ?? message);

        await _signalRService.BroadcastMessageAsync(request.ChatId, messageDto);

        return messageDto;
    }
}
