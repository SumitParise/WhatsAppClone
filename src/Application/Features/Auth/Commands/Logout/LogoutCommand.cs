using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using MediatR;
using WhatsAppClone.Application.Interfaces;

namespace WhatsAppClone.Application.Features.Auth.Commands.Logout;

public record LogoutCommand(string RefreshToken) : IRequest<bool>;

public class LogoutCommandHandler : IRequestHandler<LogoutCommand, bool>
{
    private readonly IUnitOfWork _unitOfWork;

    public LogoutCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(LogoutCommand request, CancellationToken cancellationToken)
    {
        var user = await _unitOfWork.Users.GetByRefreshTokenAsync(request.RefreshToken);
        if (user == null)
        {
            return false;
        }

        var oldToken = user.RefreshTokens.FirstOrDefault(x => x.Token == request.RefreshToken);
        if (oldToken != null)
        {
            oldToken.RevokedAt = DateTime.UtcNow;
            _unitOfWork.Users.Update(user);
            await _unitOfWork.SaveChangesAsync();
        }

        return true;
    }
}
