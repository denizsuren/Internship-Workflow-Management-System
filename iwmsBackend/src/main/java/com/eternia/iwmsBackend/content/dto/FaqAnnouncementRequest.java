package com.eternia.iwmsBackend.content.dto;

public class FaqAnnouncementRequest {

    private String contentType;
    private String title;
    private String body;
    private Boolean published;

    public FaqAnnouncementRequest() {
    }

    public FaqAnnouncementRequest(String contentType, String title, String body, Boolean published) {
        this.contentType = contentType;
        this.title = title;
        this.body = body;
        this.published = published;
    }

    public String getContentType() {
        return contentType;
    }

    public void setContentType(String contentType) {
        this.contentType = contentType;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }

    public Boolean getPublished() {
        return published;
    }

    public void setPublished(Boolean published) {
        this.published = published;
    }
}