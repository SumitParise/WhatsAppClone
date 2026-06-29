using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using MediatR;
using WhatsAppClone.Application.DTOs;
using WhatsAppClone.Application.Interfaces;
using WhatsAppClone.Domain.Enums;

namespace WhatsAppClone.Application.Features.Chats.Queries.GetChats;

public record GetChatsQuery(Guid UserId) : IRequest<IEnumerable<ChatDto>>;

public class GetChatsQueryHandler : IRequestHandler<GetChatsQuery, IEnumerable<ChatDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public GetChatsQueryHandler(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    public async Task<IEnumerable<ChatDto>> Handle(GetChatsQuery request, CancellationToken cancellationToken)
    {
        var chats = await _unitOfWork.Chats.GetUserChatsAsync(request.UserId);
        var chatDtos = new List<ChatDto>();

        foreach (var chat in chats)
        {
            var chatDto = _mapper.Map<ChatDto>(chat);
            
            var member = chat.Members.FirstOrDefault(m => m.UserId == request.UserId);
            if (member != null)
            {
                chatDto.Role = member.Role.ToString();
                chatDto.IsPinned = member.IsPinned;
                chatDto.IsArchived = member.IsArchived;
                chatDto.IsMuted = member.IsMuted;
            }

            chatDto.UnreadCount = await _unitOfWork.Messages.GetUnreadCountAsync(chat.Id, request.UserId);
            chatDtos.Add(chatDto);
        }

        return chatDtos;
    }
}
