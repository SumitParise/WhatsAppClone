using AutoMapper;
using System.Linq;
using WhatsAppClone.Application.DTOs;
using WhatsAppClone.Domain.Entities;

namespace WhatsAppClone.Application.Common.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<User, UserDto>();
        
        CreateMap<Message, MessageDto>()
            .ForMember(dest => dest.SenderName, opt => opt.MapFrom(src => src.Sender != null ? src.Sender.Username : string.Empty))
            .ForMember(dest => dest.ParentMessageContent, opt => opt.MapFrom(src => src.ParentMessage != null ? src.ParentMessage.Content : null));

        CreateMap<MessageReaction, ReactionDto>()
            .ForMember(dest => dest.Username, opt => opt.MapFrom(src => src.User != null ? src.User.Username : string.Empty));

        CreateMap<Chat, ChatDto>()
            .ForMember(dest => dest.Members, opt => opt.MapFrom(src => src.Members != null ? src.Members.Select(m => m.User).ToList() : null))
            .ForMember(dest => dest.LastMessage, opt => opt.MapFrom(src => src.Messages != null ? src.Messages.OrderByDescending(m => m.CreatedAt).FirstOrDefault() : null));
    }
}
