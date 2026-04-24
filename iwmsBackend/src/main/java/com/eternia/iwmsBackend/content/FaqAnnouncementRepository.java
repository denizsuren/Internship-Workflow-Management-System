package com.eternia.iwmsBackend.content;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FaqAnnouncementRepository extends JpaRepository<FaqAnnouncement, Long> {

    List<FaqAnnouncement> findAllByOrderByUpdatedAtDesc();

    List<FaqAnnouncement> findByPublishedTrueOrderByUpdatedAtDesc();

    List<FaqAnnouncement> findByPublishedTrueAndContentTypeOrderByUpdatedAtDesc(ContentType contentType);
}