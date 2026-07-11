package com.testigooculto.transaction_engine.infrastructure.rest;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.support.ResourceRegion;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpRange;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import com.testigooculto.transaction_engine.application.service.PodcastEpisodeService;
import com.testigooculto.transaction_engine.domain.exception.PaymentRequiredException;
import com.testigooculto.transaction_engine.domain.model.PodcastEpisode;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/episodes")
@RequiredArgsConstructor
public class PodcastEpisodeController {

    private final PodcastEpisodeService episodeService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PodcastEpisode> uploadEpisode(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("cost") BigDecimal cost,
            @RequestParam("isPremium") boolean isPremium,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) throws IOException {

        String username = userDetails.getUsername();
        String ipAddress = request.getRemoteAddr();

        PodcastEpisode saved = episodeService.createEpisode(
                title,
                description,
                cost,
                isPremium,
                file.getOriginalFilename(),
                file.getInputStream(),
                username,
                ipAddress
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping
    public ResponseEntity<List<PodcastEpisode>> getAllEpisodes(
            @AuthenticationPrincipal UserDetails userDetails) {
        String username = userDetails != null ? userDetails.getUsername() : null;
        return ResponseEntity.ok(episodeService.getAllEpisodes(username));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PodcastEpisode> getEpisodeById(@PathVariable UUID id) {
        return ResponseEntity.ok(episodeService.getEpisodeById(id));
    }

    @GetMapping("/stream/{id}")
    public ResponseEntity<ResourceRegion> streamEpisode(
            @PathVariable UUID id,
            @RequestHeader HttpHeaders headers,
            @AuthenticationPrincipal UserDetails userDetails) throws IOException {

        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String username = userDetails.getUsername();

        if (!episodeService.isEpisodeUnlocked(username, id)) {
            throw new PaymentRequiredException("Contenido premium bloqueado. Requiere desbloqueo previo con esencia.");
        }

        PodcastEpisode episode = episodeService.getEpisodeById(id);

        java.io.File file = new java.io.File(episode.getAudioPath());
        if (!file.exists()) {
            return ResponseEntity.notFound().build();
        }

        FileSystemResource resource = new FileSystemResource(file);
        ResourceRegion region = resourceRegion(resource, headers);

        return ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
                .contentType(MediaType.parseMediaType("audio/mpeg"))
                .body(region);
    }

    private ResourceRegion resourceRegion(FileSystemResource resource, HttpHeaders headers) throws IOException {
        long contentLength = resource.contentLength();
        HttpRange range = headers.getRange().isEmpty() ? null : headers.getRange().get(0);
        if (range != null) {
            long start = range.getRangeStart(contentLength);
            long end = range.getRangeEnd(contentLength);
            long rangeLength = Math.min(1024 * 1024, end - start + 1); // Chunks de 1MB
            return new ResourceRegion(resource, start, rangeLength);
        } else {
            long rangeLength = Math.min(1024 * 1024, contentLength);
            return new ResourceRegion(resource, 0, rangeLength);
        }
    }
}
