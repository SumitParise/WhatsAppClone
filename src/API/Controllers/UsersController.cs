using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WhatsAppClone.Application.DTOs;
using WhatsAppClone.Application.Interfaces;
using WhatsAppClone.Persistence;

namespace WhatsAppClone.API.Controllers;

[Authorize]
public class UsersController : BaseApiController
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ApplicationDbContext _dbContext;
    private readonly IMapper _mapper;

    public UsersController(IUnitOfWork unitOfWork, ApplicationDbContext dbContext, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _dbContext = dbContext;
        _mapper = mapper;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<UserDto>>> GetAllUsers()
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var currentUserId))
        {
            return Unauthorized();
        }

        var users = await _dbContext.Users
            .Where(u => u.Id != currentUserId)
            .OrderBy(u => u.Username)
            .ToListAsync();

        return Ok(_mapper.Map<IEnumerable<UserDto>>(users));
    }

    [HttpGet("profile")]
    public async Task<ActionResult<UserDto>> GetProfile()
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var currentUserId))
        {
            return Unauthorized();
        }

        var user = await _unitOfWork.Users.GetByIdAsync(currentUserId);
        if (user == null)
        {
            return NotFound();
        }

        return Ok(_mapper.Map<UserDto>(user));
    }

    [HttpPut("profile")]
    public async Task<ActionResult<UserDto>> UpdateProfile(UpdateProfileRequest request)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var currentUserId))
        {
            return Unauthorized();
        }

        var user = await _unitOfWork.Users.GetByIdAsync(currentUserId);
        if (user == null)
        {
            return NotFound();
        }

        if (!string.IsNullOrEmpty(request.Username))
        {
            var existing = await _unitOfWork.Users.GetByUsernameAsync(request.Username);
            if (existing != null && existing.Id != currentUserId)
            {
                return BadRequest("Username is already taken.");
            }
            user.Username = request.Username;
        }

        if (request.Bio != null)
        {
            user.Bio = request.Bio;
        }

        if (request.AvatarUrl != null)
        {
            user.AvatarUrl = request.AvatarUrl;
        }

        user.UpdatedAt = DateTime.UtcNow;
        _unitOfWork.Users.Update(user);
        await _unitOfWork.SaveChangesAsync();

        return Ok(_mapper.Map<UserDto>(user));
    }
}

public class UpdateProfileRequest
{
    public string? Username { get; set; }
    public string? Bio { get; set; }
    public string? AvatarUrl { get; set; }
}
