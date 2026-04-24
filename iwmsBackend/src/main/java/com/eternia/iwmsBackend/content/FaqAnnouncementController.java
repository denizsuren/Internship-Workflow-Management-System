package com.eternia.iwmsBackend.content;

import com.eternia.iwmsBackend.auth.AuthenticatedUserService;
import com.eternia.iwmsBackend.content.dto.FaqAnnouncementRequest;
import com.eternia.iwmsBackend.content.dto.FaqAnnouncementResponse;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/content")
@CrossOrigin(origins = "http://localhost:5173")
public class FaqAnnouncementController {

    private final FaqAnnouncementService contentService;
    private final AuthenticatedUserService authenticatedUserService;

    public FaqAnnouncementController(FaqAnnouncementService contentService,
                                     AuthenticatedUserService authenticatedUserService) {
        this.contentService = contentService;
        this.authenticatedUserService = authenticatedUserService;
    }

    @GetMapping
    public List<FaqAnnouncementResponse> getAllContent() {
        return contentService.getAllContent();
    }

    @GetMapping("/published")
    public List<FaqAnnouncementResponse> getPublishedContent() {
        return contentService.getPublishedContent();
    }

    @GetMapping("/published/{type}")
    public List<FaqAnnouncementResponse> getPublishedByType(@PathVariable String type) {
        return contentService.getPublishedByType(type);
    }

    @PostMapping
    public FaqAnnouncementResponse createContent(@RequestBody FaqAnnouncementRequest request,
                                                 Authentication authentication) {
        return contentService.createContent(
                request,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @PutMapping("/{id}")
    public FaqAnnouncementResponse updateContent(@PathVariable Long id,
                                                 @RequestBody FaqAnnouncementRequest request,
                                                 Authentication authentication) {
        return contentService.updateContent(
                id,
                request,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @DeleteMapping("/{id}")
    public void deleteContent(@PathVariable Long id) {
        contentService.deleteContent(id);
    }
}