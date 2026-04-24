package com.eternia.iwmsBackend.content;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.content.dto.FaqAnnouncementRequest;
import com.eternia.iwmsBackend.content.dto.FaqAnnouncementResponse;
import com.eternia.iwmsBackend.user.User;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FaqAnnouncementService {

    private final FaqAnnouncementRepository repository;

    public FaqAnnouncementService(FaqAnnouncementRepository repository) {
        this.repository = repository;
    }

    public List<FaqAnnouncementResponse> getAllContent() {
        return repository.findAllByOrderByUpdatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<FaqAnnouncementResponse> getPublishedContent() {
        return repository.findByPublishedTrueOrderByUpdatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<FaqAnnouncementResponse> getPublishedByType(String rawType) {
        ContentType contentType = parseContentType(rawType);

        return repository.findByPublishedTrueAndContentTypeOrderByUpdatedAtDesc(contentType)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public FaqAnnouncementResponse createContent(FaqAnnouncementRequest request, User currentUser) {
        validateRequest(request);

        FaqAnnouncement content = new FaqAnnouncement();
        content.setContentType(parseContentType(request.getContentType()));
        content.setTitle(request.getTitle().trim());
        content.setBody(request.getBody().trim());
        content.setPublished(Boolean.TRUE.equals(request.getPublished()));
        content.setCreatedByEmail(currentUser.getEmail());

        FaqAnnouncement saved = repository.save(content);
        return toResponse(saved);
    }

    public FaqAnnouncementResponse updateContent(Long id, FaqAnnouncementRequest request, User currentUser) {
        validateRequest(request);

        FaqAnnouncement existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Content not found"));

        existing.setContentType(parseContentType(request.getContentType()));
        existing.setTitle(request.getTitle().trim());
        existing.setBody(request.getBody().trim());
        existing.setPublished(Boolean.TRUE.equals(request.getPublished()));
        existing.setCreatedByEmail(currentUser.getEmail());

        FaqAnnouncement saved = repository.save(existing);
        return toResponse(saved);
    }

    public void deleteContent(Long id) {
        FaqAnnouncement existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Content not found"));

        repository.delete(existing);
    }

    private void validateRequest(FaqAnnouncementRequest request) {
        if (request.getContentType() == null || request.getContentType().isBlank()) {
            throw new BadRequestException("Content type is required");
        }

        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new BadRequestException("Title is required");
        }

        if (request.getBody() == null || request.getBody().isBlank()) {
            throw new BadRequestException("Content body is required");
        }

        parseContentType(request.getContentType());
    }

    private ContentType parseContentType(String rawType) {
        try {
            return ContentType.valueOf(rawType.trim().toUpperCase());
        } catch (Exception ex) {
            throw new BadRequestException("Content type must be ANNOUNCEMENT or FAQ");
        }
    }

    private FaqAnnouncementResponse toResponse(FaqAnnouncement content) {
        return new FaqAnnouncementResponse(
                content.getId(),
                content.getContentType().name(),
                content.getTitle(),
                content.getBody(),
                content.getPublished(),
                content.getCreatedByEmail(),
                content.getCreatedAt(),
                content.getUpdatedAt()
        );
    }
}