
package com.demoGen.demo;

import com.demoGen.demo.entity.Document;
import com.demoGen.demo.repository.DocumentRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import com.demoGen.demo.service.DocumentRecoveryService;
import com.demoGen.demo.service.DocumentService;
import com.demoGen.demo.service.VectorStoreService;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DocumentRecoveryServiceTest {

    @Mock
    private DocumentRepository documentRepository;

    @Mock
    private VectorStoreService vectorStoreService;

    @Mock
    private DocumentService documentService;

    @InjectMocks
    private DocumentRecoveryService documentRecoveryService;

    private Document pendingDocument;

    @BeforeEach
    void setUp() {
        pendingDocument = new Document();
        pendingDocument.setId(100L);
        pendingDocument.setFilename("test-recovery.pdf");
        pendingDocument.setDocumentHash("test-hash-123");
        pendingDocument.setStatus("DELETE_PENDING");
    }

    @Test
    void shouldDeleteMetadataWhenVectorCleanupSucceeds() {
        when(documentRepository.findByStatus("CLEANUP_PENDING"))
                .thenReturn(List.of());

        when(documentRepository.findByStatus("DELETE_PENDING"))
                .thenReturn(List.of(pendingDocument));

        assertDoesNotThrow(
                () -> documentRecoveryService.recoverPendingDocuments());

        verify(vectorStoreService)
                .deleteChunksByDocumentHash("test-hash-123");

        verify(documentService)
                .deleteDocumentRecordOnly("test-hash-123");
    }

    @Test
    void shouldKeepPendingMetadataWhenVectorCleanupFails() {
        when(documentRepository.findByStatus("CLEANUP_PENDING"))
                .thenReturn(List.of());

        when(documentRepository.findByStatus("DELETE_PENDING"))
                .thenReturn(List.of(pendingDocument));

        doThrow(new RuntimeException("Simulated ChromaDB failure"))
                .when(vectorStoreService)
                .deleteChunksByDocumentHash("test-hash-123");

        assertDoesNotThrow(
                () -> documentRecoveryService.recoverPendingDocuments());

        verify(vectorStoreService)
                .deleteChunksByDocumentHash("test-hash-123");

        verify(documentService, never())
                .deleteDocumentRecordOnly("test-hash-123");
    }

    @Test
    void shouldAttemptDeletePendingWhenCleanupPendingQueryFails() {
        when(documentRepository.findByStatus("CLEANUP_PENDING"))
                .thenThrow(
                        new RuntimeException("Simulated database failure"));

        when(documentRepository.findByStatus("DELETE_PENDING"))
                .thenReturn(List.of(pendingDocument));

        assertDoesNotThrow(
                () -> documentRecoveryService.recoverPendingDocuments());

        verify(documentRepository)
                .findByStatus("CLEANUP_PENDING");

        verify(documentRepository)
                .findByStatus("DELETE_PENDING");

        verify(vectorStoreService)
                .deleteChunksByDocumentHash("test-hash-123");

        verify(documentService)
                .deleteDocumentRecordOnly("test-hash-123");
    }
}
