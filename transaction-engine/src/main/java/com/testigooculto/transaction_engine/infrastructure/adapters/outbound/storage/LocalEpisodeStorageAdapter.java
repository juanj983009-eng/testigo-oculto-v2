package com.testigooculto.transaction_engine.infrastructure.adapters.outbound.storage;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.testigooculto.transaction_engine.domain.ports.outbound.EpisodeStorageService;

@Service
public class LocalEpisodeStorageAdapter implements EpisodeStorageService {

    @Value("${app.podcast.storage-dir:/app/podcast-audio}")
    private String storageDir;

    @Override
    public String store(String filename, InputStream audioStream) {
        try {
            Path uploadPath = Paths.get(storageDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            // Limpiar el nombre del archivo para prevenir path traversal
            String cleanFilename = Paths.get(filename).getFileName().toString();
            Path filePath = uploadPath.resolve(cleanFilename);
            Files.copy(audioStream, filePath, StandardCopyOption.REPLACE_EXISTING);
            return filePath.toString();
        } catch (IOException e) {
            throw new RuntimeException("Error guardando el archivo de audio: " + filename, e);
        }
    }
}
