using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using FluentValidation;
using MediatR;
using WhatsAppClone.Application.DTOs;
using WhatsAppClone.Application.Interfaces;

namespace WhatsAppClone.Application.Features.Messages.Queries.GetMessages;

public record GetMessagesQuery(Guid ChatId, Guid UserId, int Skip, int Take) : IRequest<IEnumerable<MessageDto>>;

public class GetMessagesQueryValidator : AbstractValidator<GetMessagesQuery>
{
    public GetMessagesQueryValidator()
    {
        RuleFor(x => x.ChatId).NotEmpty();
        RuleFor(x => x.UserId).NotEmpty();
        RuleFor(x => x.Skip).GreaterThanOrEqualTo(0);
        RuleFor(x => x.Take).GreaterThan(0).LessThanOrEqualTo(100);
    }
}

public class GetMessagesQueryHandler : IRequestHandler<GetMessagesQuery, IEnumerable<MessageDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public GetMessagesQueryHandler(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    public async Task<IEnumerable<MessageDto>> Handle(GetMessagesQuery request, CancellationToken cancellationToken)
    {
        var isMember = await _unitOfWork.Chats.IsMemberAsync(request.ChatId, request.UserId);
        if (!isMember)
        {
            throw new UnauthorizedAccessException("You are not a member of this chat.");
        }

        var messages = await _unitOfWork.Messages.GetChatMessagesAsync(request.ChatId, request.Skip, request.Take);

        return _mapper.Map<IEnumerable<MessageDto>>(messages);
    }
}
