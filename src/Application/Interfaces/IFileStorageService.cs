using System.IO;
using System.Threading.Tasks;

namespace WhatsAppClone.Application.Interfaces;

public interface IFileStorageService
{
    Task<string> SaveFileAsync(Stream fileStream, string fileName, string contentType);
    void DeleteFile(string fileUrl);
}
