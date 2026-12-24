
package com.demoGen.demo.service;

import com.demoGen.demo.entity.Document;
import com.demoGen.demo.repository.DocumentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final VectorStoreService vectorStoreService;

    public DocumentService(
            DocumentRepository documentRepository,
            VectorStoreService vectorStoreService) {
        this.documentRepository = documentRepository;
        this.vectorStoreService = vectorStoreService;
    }

    public boolean documentExists(String hash) {
        return documentRepository.existsByDocumentHash(hash);
    }

    public Document saveDocument(String filename, String hash) {
        return saveDocument(filename, hash, "READY");
    }

    @Transactional
    public Document saveDocument(
            String filename, String hash, String status) {

        Document document = new Document();
        document.setFilename(filename);
        document.setDocumentHash(hash);
        document.setStatus(status);

        return documentRepository.saveAndFlush(document);
    }

    public Optional<Document> findByHash(String hash) {
        return documentRepository.findByDocumentHash(hash);
    }

    public List<Document> findAllDocuments() {
        return documentRepository.findAll();
    }

    @Transactional
    public Document updateStatus(String hash, String status) {
        Document document = documentRepository.findByDocumentHash(hash)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Document not found: " + hash));

        document.setStatus(status);
        return documentRepository.saveAndFlush(document);
    }

    public boolean deleteDocument(String hash) {
        Optional<Document> optionalDocument =
                documentRepository.findByDocumentHash(hash);

        if (optionalDocument.isEmpty()) {
            return false;
        }

        // Persist deletion intent before modifying ChromaDB.
        updateStatus(hash, "DELETE_PENDING");

        // If this fails, retain the MySQL record for a future retry.
        vectorStoreService.deleteChunksByDocumentHash(hash);

        // Remove metadata only after vector deletion succeeds.
        deleteDocumentRecordOnly(hash);

        return true;
    }

    @Transactional
    public void deleteDocumentRecordOnly(String hash) {
        documentRepository.findByDocumentHash(hash).ifPresent(document -> {
            documentRepository.delete(document);
            documentRepository.flush();
        });
    }
}
