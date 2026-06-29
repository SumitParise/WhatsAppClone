using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using WhatsAppClone.Application.Interfaces;

namespace WhatsAppClone.API.Controllers;

[Authorize]
public class FilesController : BaseApiController
{
    private readonly IFileStorageService _fileStorageService;

    public FilesController(IFileStorageService fileStorageService)
    {
        _fileStorageService = fileStorageService;
    }

    [HttpPost("upload")]
    public async Task<IActionResult> Upload(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest("No file was uploaded.");
        }

        using var stream = file.OpenReadStream();
        var fileUrl = await _fileStorageService.SaveFileAsync(stream, file.FileName, file.ContentType);

        return Ok(new
        {
            FileUrl = fileUrl,
            FileName = file.FileName,
            FileSize = file.Length,
            ContentType = file.ContentType
        });
    }
}
