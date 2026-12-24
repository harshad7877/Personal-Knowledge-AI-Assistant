
package com.demoGen.demo.service;
import org.springframework.scheduling.annotation.Scheduled;
import java.util.concurrent.atomic.AtomicBoolean;
import com.demoGen.demo.entity.Document;
import com.demoGen.demo.repository.DocumentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DocumentRecoveryService {
    private final AtomicBoolean recoveryRunning = new AtomicBoolean(false);
    private static final Logger logger =
            LoggerFactory.getLogger(DocumentRecoveryService.class);

    private final DocumentRepository documentRepository;
    private final VectorStoreService vectorStoreService;
    private final DocumentService documentService;

    public DocumentRecoveryService(
            DocumentRepository documentRepository,
            VectorStoreService vectorStoreService,
            DocumentService documentService) {

        this.documentRepository = documentRepository;
        this.vectorStoreService = vectorStoreService;
        this.documentService = documentService;
    }


@Scheduled(fixedDelay = 60000)
public void recoverPendingDocuments() {
    if (!recoveryRunning.compareAndSet(false, true)) {
        return;
    }

    try {
        try {
            recoverByStatus("CLEANUP_PENDING");
        } catch (Exception exception) {
            logger.error(
                "Failed to recover CLEANUP_PENDING documents",
                exception
            );
        }

        try {
            recoverByStatus("DELETE_PENDING");
        } catch (Exception exception) {
            logger.error(
                "Failed to recover DELETE_PENDING documents",
                exception
            );
        }
    } finally {
        recoveryRunning.set(false);
    }
}


    private void recoverByStatus(String status) {

        List<Document> pendingDocuments =
                documentRepository.findByStatus(status);

        for (Document document : pendingDocuments) {
            String hash = document.getDocumentHash();

            try {
                // Retry removing vectors for this document.
                vectorStoreService.deleteChunksByDocumentHash(hash);

                // Both states represent operations that should finish
                // by removing the document metadata after vector cleanup.
                documentService.deleteDocumentRecordOnly(hash);

                logger.info(
                        "Recovered document {} with status {}",
                        hash, status);

            } catch (Exception exception) {
                logger.error(
                        "Recovery failed for document {} with status {}. "
                                + "It will remain pending for a future retry.",
                        hash, status, exception);
            }
        }
    }
}
