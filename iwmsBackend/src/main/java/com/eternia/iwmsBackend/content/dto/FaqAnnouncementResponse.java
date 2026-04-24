package com.eternia.iwmsBackend.content.dto;

import java.time.LocalDateTime;

public class FaqAnnouncementResponse {

    private Long id;
    private String contentType;
    private String title;
    private String body;
    private Boolean published;
    private String createdByEmail;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public FaqAnnouncementResponse() {
    }

    public FaqAnnouncementResponse(Long id,
                                   String contentType,
                                   String title,
                                   String body,
                                   Boolean published,
                                   String createdByEmail,
                                   LocalDateTime createdAt,
                                   LocalDateTime updatedAt) {
        this.id = id;
        this.contentType = contentType;
        this.title = title;
        this.body = body;
        this.published = published;
        this.createdByEmail = createdByEmail;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() {
        return id;
    }

    public String getContentType() {
        return contentType;
    }

    public String getTitle() {
        return title;
    }

    public String getBody() {
        return body;
    }

    public Boolean getPublished() {
        return published;
    }

    public String getCreatedByEmail() {
        return createdByEmail;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}