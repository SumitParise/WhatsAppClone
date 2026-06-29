using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using WhatsAppClone.Application.Interfaces;

namespace WhatsAppClone.Infrastructure.Storage;

public class LocalFileStorageService : IFileStorageService
{
    private readonly string _uploadPath;
    private const string BaseUrl = "/uploads/";

    public LocalFileStorageService(IWebHostEnvironment env, IConfiguration configuration)
    {
        var uploadDir = configuration["FileStorage:UploadDirectory"] ?? "wwwroot/uploads";
        
        _uploadPath = Path.IsPathRooted(uploadDir) 
            ? uploadDir 
            : Path.Combine(env.ContentRootPath, uploadDir);

        if (!Directory.Exists(_uploadPath))
        {
            Directory.CreateDirectory(_uploadPath);
        }
    }

    public async Task<string> SaveFileAsync(Stream fileStream, string fileName, string contentType)
    {
        var uniqueFileName = $"{Guid.NewGuid()}_{Path.GetFileName(fileName)}";
        var filePath = Path.Combine(_uploadPath, uniqueFileName);

        using var destinationStream = new FileStream(filePath, FileMode.Create, FileAccess.Write, FileShare.None, 4096, useAsync: true);
        await fileStream.CopyToAsync(destinationStream);

        return $"{BaseUrl}{uniqueFileName}";
    }

    public void DeleteFile(string fileUrl)
    {
        if (string.IsNullOrWhiteSpace(fileUrl)) return;

        var fileName = Path.GetFileName(fileUrl);
        var filePath = Path.Combine(_uploadPath, fileName);

        if (File.Exists(filePath))
        {
            File.Delete(filePath);
        }
    }
}
