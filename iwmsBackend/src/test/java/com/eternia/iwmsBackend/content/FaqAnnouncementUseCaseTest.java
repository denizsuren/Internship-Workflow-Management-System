package com.eternia.iwmsBackend.content;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.content.dto.FaqAnnouncementRequest;
import com.eternia.iwmsBackend.content.dto.FaqAnnouncementResponse;
import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class FaqAnnouncementUseCaseTest {

    private FaqAnnouncementRepository repository;
    private FaqAnnouncementService service;

    private User admin;
    private User coordinator;

    @BeforeEach
    void setUp() {
        repository = mock(FaqAnnouncementRepository.class);
        service = new FaqAnnouncementService(repository);

        admin = new User(1L, "Admin User", "admin@iwms.local", "secret", Role.ADMIN, true);
        coordinator = new User(2L, "Coordinator User", "coordinator@iwms.local", "secret", Role.COORDINATOR, true);
    }

    @Test
    void getAllContentReturnsAllItemsOrderedByRepository() {
        FaqAnnouncement announcement = content(
                1L,
                ContentType.ANNOUNCEMENT,
                "Internship deadline",
                "Submit reports by Friday.",
                true,
                admin.getEmail()
        );

        FaqAnnouncement faq = content(
                2L,
                ContentType.FAQ,
                "Can I edit a submitted report?",
                "Submitted reports cannot be edited.",
                false,
                coordinator.getEmail()
        );

        when(repository.findAllByOrderByUpdatedAtDesc()).thenReturn(List.of(announcement, faq));

        List<FaqAnnouncementResponse> responses = service.getAllContent();

        assertEquals(2, responses.size());
        assertEquals(1L, responses.get(0).getId());
        assertEquals("ANNOUNCEMENT", responses.get(0).getContentType());
        assertEquals("Internship deadline", responses.get(0).getTitle());
        assertTrue(responses.get(0).getPublished());

        assertEquals(2L, responses.get(1).getId());
        assertEquals("FAQ", responses.get(1).getContentType());
        assertFalse(responses.get(1).getPublished());

        verify(repository).findAllByOrderByUpdatedAtDesc();
    }

    @Test
    void getPublishedContentReturnsOnlyPublishedItems() {
        FaqAnnouncement announcement = content(
                1L,
                ContentType.ANNOUNCEMENT,
                "Published announcement",
                "Visible to students.",
                true,
                admin.getEmail()
        );

        when(repository.findByPublishedTrueOrderByUpdatedAtDesc()).thenReturn(List.of(announcement));

        List<FaqAnnouncementResponse> responses = service.getPublishedContent();

        assertEquals(1, responses.size());
        assertEquals("Published announcement", responses.get(0).getTitle());
        assertTrue(responses.get(0).getPublished());

        verify(repository).findByPublishedTrueOrderByUpdatedAtDesc();
    }

    @Test
    void getPublishedByTypeParsesTypeCaseInsensitively() {
        FaqAnnouncement faq = content(
                2L,
                ContentType.FAQ,
                "Report FAQ",
                "Upload a PDF report.",
                true,
                admin.getEmail()
        );

        when(repository.findByPublishedTrueAndContentTypeOrderByUpdatedAtDesc(ContentType.FAQ))
                .thenReturn(List.of(faq));

        List<FaqAnnouncementResponse> responses = service.getPublishedByType(" faq ");

        assertEquals(1, responses.size());
        assertEquals("FAQ", responses.get(0).getContentType());
        assertEquals("Report FAQ", responses.get(0).getTitle());

        verify(repository).findByPublishedTrueAndContentTypeOrderByUpdatedAtDesc(ContentType.FAQ);
    }

    @Test
    void getPublishedByTypeRejectsInvalidType() {
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> service.getPublishedByType("NEWS")
        );

        assertEquals("Content type must be ANNOUNCEMENT or FAQ", exception.getMessage());

        verifyNoInteractions(repository);
    }

    @Test
    void createAnnouncementStoresTrimmedFieldsPublishedFlagAndCreatorEmail() {
        FaqAnnouncementRequest request = new FaqAnnouncementRequest(
                " announcement ",
                "  Final demo reminder  ",
                "  Final demo starts at 10:00.  ",
                true
        );

        when(repository.save(any(FaqAnnouncement.class))).thenAnswer(invocation -> {
            FaqAnnouncement saved = invocation.getArgument(0);
            saved.setId(10L);
            return saved;
        });

        FaqAnnouncementResponse response = service.createContent(request, admin);

        assertEquals(10L, response.getId());
        assertEquals("ANNOUNCEMENT", response.getContentType());
        assertEquals("Final demo reminder", response.getTitle());
        assertEquals("Final demo starts at 10:00.", response.getBody());
        assertTrue(response.getPublished());
        assertEquals(admin.getEmail(), response.getCreatedByEmail());

        ArgumentCaptor<FaqAnnouncement> captor = ArgumentCaptor.forClass(FaqAnnouncement.class);
        verify(repository).save(captor.capture());

        FaqAnnouncement saved = captor.getValue();
        assertEquals(ContentType.ANNOUNCEMENT, saved.getContentType());
        assertEquals("Final demo reminder", saved.getTitle());
        assertEquals("Final demo starts at 10:00.", saved.getBody());
        assertTrue(saved.getPublished());
        assertEquals(admin.getEmail(), saved.getCreatedByEmail());
    }

    @Test
    void createFaqDefaultsPublishedToFalseWhenRequestPublishedIsNull() {
        FaqAnnouncementRequest request = new FaqAnnouncementRequest(
                "FAQ",
                "Can I submit late?",
                "Contact the coordinator.",
                null
        );

        when(repository.save(any(FaqAnnouncement.class))).thenAnswer(invocation -> invocation.getArgument(0));

        FaqAnnouncementResponse response = service.createContent(request, coordinator);

        assertEquals("FAQ", response.getContentType());
        assertFalse(response.getPublished());
        assertEquals(coordinator.getEmail(), response.getCreatedByEmail());

        ArgumentCaptor<FaqAnnouncement> captor = ArgumentCaptor.forClass(FaqAnnouncement.class);
        verify(repository).save(captor.capture());
        assertFalse(captor.getValue().getPublished());
    }

    @Test
    void createContentRejectsMissingRequiredFields() {
        assertBadCreate(
                new FaqAnnouncementRequest("", "Title", "Body", true),
                "Content type is required"
        );

        assertBadCreate(
                new FaqAnnouncementRequest("FAQ", "", "Body", true),
                "Title is required"
        );

        assertBadCreate(
                new FaqAnnouncementRequest("FAQ", "Title", "", true),
                "Content body is required"
        );

        verify(repository, never()).save(any(FaqAnnouncement.class));
    }

    @Test
    void createContentRejectsInvalidType() {
        FaqAnnouncementRequest request = new FaqAnnouncementRequest(
                "NEWS",
                "Title",
                "Body",
                true
        );

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> service.createContent(request, admin)
        );

        assertEquals("Content type must be ANNOUNCEMENT or FAQ", exception.getMessage());

        verify(repository, never()).save(any(FaqAnnouncement.class));
    }

    @Test
    void updateContentChangesTypeTitleBodyAndPublishedFlag() {
        FaqAnnouncement existing = content(
                10L,
                ContentType.FAQ,
                "Old title",
                "Old body",
                false,
                admin.getEmail()
        );

        FaqAnnouncementRequest request = new FaqAnnouncementRequest(
                "ANNOUNCEMENT",
                " Updated title ",
                " Updated body ",
                true
        );

        when(repository.findById(10L)).thenReturn(Optional.of(existing));
        when(repository.save(any(FaqAnnouncement.class))).thenAnswer(invocation -> invocation.getArgument(0));

        FaqAnnouncementResponse response = service.updateContent(10L, request, coordinator);

        assertEquals(10L, response.getId());
        assertEquals("ANNOUNCEMENT", response.getContentType());
        assertEquals("Updated title", response.getTitle());
        assertEquals("Updated body", response.getBody());
        assertTrue(response.getPublished());
        assertEquals(admin.getEmail(), response.getCreatedByEmail());

        assertEquals(ContentType.ANNOUNCEMENT, existing.getContentType());
        assertEquals("Updated title", existing.getTitle());
        assertEquals("Updated body", existing.getBody());
        assertTrue(existing.getPublished());

        verify(repository).findById(10L);
        verify(repository).save(existing);
    }

    @Test
    void updateContentCanUnpublishExistingContent() {
        FaqAnnouncement existing = content(
                10L,
                ContentType.ANNOUNCEMENT,
                "Published item",
                "Visible body",
                true,
                admin.getEmail()
        );

        FaqAnnouncementRequest request = new FaqAnnouncementRequest(
                "ANNOUNCEMENT",
                "Published item",
                "Visible body",
                false
        );

        when(repository.findById(10L)).thenReturn(Optional.of(existing));
        when(repository.save(any(FaqAnnouncement.class))).thenAnswer(invocation -> invocation.getArgument(0));

        FaqAnnouncementResponse response = service.updateContent(10L, request, admin);

        assertFalse(response.getPublished());
        assertFalse(existing.getPublished());

        verify(repository).save(existing);
    }

    @Test
    void updateContentDefaultsPublishedToFalseWhenRequestPublishedIsNull() {
        FaqAnnouncement existing = content(
                10L,
                ContentType.FAQ,
                "FAQ",
                "Answer",
                true,
                admin.getEmail()
        );

        FaqAnnouncementRequest request = new FaqAnnouncementRequest(
                "FAQ",
                "FAQ",
                "Answer",
                null
        );

        when(repository.findById(10L)).thenReturn(Optional.of(existing));
        when(repository.save(any(FaqAnnouncement.class))).thenAnswer(invocation -> invocation.getArgument(0));

        FaqAnnouncementResponse response = service.updateContent(10L, request, admin);

        assertFalse(response.getPublished());
        assertFalse(existing.getPublished());

        verify(repository).save(existing);
    }

    @Test
    void updateContentRejectsUnknownId() {
        FaqAnnouncementRequest request = new FaqAnnouncementRequest(
                "FAQ",
                "Title",
                "Body",
                true
        );

        when(repository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> service.updateContent(404L, request, admin)
        );

        assertEquals("Content not found", exception.getMessage());

        verify(repository).findById(404L);
        verify(repository, never()).save(any(FaqAnnouncement.class));
    }

    @Test
    void updateContentRejectsInvalidRequestBeforeLookup() {
        FaqAnnouncementRequest invalid = new FaqAnnouncementRequest(
                "NEWS",
                "Title",
                "Body",
                true
        );

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> service.updateContent(10L, invalid, admin)
        );

        assertEquals("Content type must be ANNOUNCEMENT or FAQ", exception.getMessage());

        verify(repository, never()).findById(anyLong());
        verify(repository, never()).save(any(FaqAnnouncement.class));
    }

    @Test
    void deleteContentDeletesExistingContent() {
        FaqAnnouncement existing = content(
                10L,
                ContentType.FAQ,
                "Delete me",
                "Old body",
                false,
                admin.getEmail()
        );

        when(repository.findById(10L)).thenReturn(Optional.of(existing));

        service.deleteContent(10L);

        verify(repository).findById(10L);
        verify(repository).delete(existing);
    }

    @Test
    void deleteContentRejectsUnknownId() {
        when(repository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> service.deleteContent(404L)
        );

        assertEquals("Content not found", exception.getMessage());

        verify(repository).findById(404L);
        verify(repository, never()).delete(any(FaqAnnouncement.class));
    }

    private void assertBadCreate(FaqAnnouncementRequest request, String expectedMessage) {
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> service.createContent(request, admin)
        );

        assertEquals(expectedMessage, exception.getMessage());
    }

    private FaqAnnouncement content(
            Long id,
            ContentType contentType,
            String title,
            String body,
            Boolean published,
            String createdByEmail
    ) {
        return new FaqAnnouncement(
                id,
                contentType,
                title,
                body,
                published,
                createdByEmail,
                LocalDateTime.of(2026, 5, 19, 10, 0),
                LocalDateTime.of(2026, 5, 19, 11, 0)
        );
    }
}
