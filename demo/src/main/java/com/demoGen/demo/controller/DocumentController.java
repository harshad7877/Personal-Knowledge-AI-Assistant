
package com.demoGen.demo.controller;

import com.demoGen.demo.service.DocumentService;
import com.demoGen.demo.service.VectorStoreService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.ai.document.Document;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private static final Logger logger =
            LoggerFactory.getLogger(DocumentController.class);

    private static final int MAX_FILENAME_LENGTH = 255;

    private final DocumentService documentService;
    private final VectorStoreService vectorStoreService;

    public DocumentController(
            DocumentService documentService,
            VectorStoreService vectorStoreService) {

        this.documentService = documentService;
        this.vectorStoreService = vectorStoreService;
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadDocument(
            @RequestParam("file") MultipartFile file) {

        // 1. Validate that a file was supplied.
        if (file == null || file.isEmpty()) {
            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Please upload a non-empty PDF file");
        }

        // 2. Validate and sanitize the original filename.
        String originalFilename = file.getOriginalFilename();

        if (originalFilename == null || originalFilename.isBlank()) {
            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "The uploaded file must have a filename");
        }

        String filename = sanitizeFilename(originalFilename);

        if (filename.isBlank()
                || filename.length() > MAX_FILENAME_LENGTH
                || !filename.toLowerCase(java.util.Locale.ROOT)
                        .endsWith(".pdf")) {

            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Only PDF files with a valid filename are allowed");
        }

        // 3. Read the uploaded bytes.
        byte[] fileBytes;

        try {
            fileBytes = file.getBytes();
        } catch (IOException exception) {
            logger.error(
                    "Failed to read uploaded file: {}",
                    filename,
                    exception);

            return errorResponse(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Failed to read the uploaded file");
        }

        if (fileBytes.length == 0) {
            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Please upload a non-empty PDF file");
        }

        // 4. Check the PDF signature.
        // A PDF normally begins with the bytes "%PDF-".
        if (!hasPdfSignature(fileBytes)) {
            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "The uploaded file is not a valid PDF file");
        }

        // 5. Calculate SHA-256 for duplicate detection.
        String documentHash;

        try {
            documentHash = calculateSha256(fileBytes);
        } catch (NoSuchAlgorithmException exception) {
            logger.error("SHA-256 is unavailable", exception);

            return errorResponse(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Failed to process the uploaded file");
        }

        if (documentService.documentExists(documentHash)) {
            return errorResponse(
                    HttpStatus.CONFLICT,
                    "This PDF has already been uploaded");
        }

        // 6. Read and split the PDF before registering it in MySQL.
        List<Document> chunks;

        try {
            PagePdfDocumentReader reader =
                    new PagePdfDocumentReader(
                            new ByteArrayResource(fileBytes));

            List<Document> pages = reader.get();

            if (pages == null || pages.isEmpty()) {
                return errorResponse(
                        HttpStatus.BAD_REQUEST,
                        "No readable pages were found in the PDF");
            }

            boolean hasReadableText = pages.stream()
                    .anyMatch(page ->
                            page.getText() != null
                                    && !page.getText().isBlank());

            if (!hasReadableText) {
                return errorResponse(
                        HttpStatus.BAD_REQUEST,
                        "No readable text was found in the PDF. "
                                + "Scanned PDFs may require OCR.");
            }

            TokenTextSplitter splitter = new TokenTextSplitter();
            List<Document> splitChunks = splitter.split(pages);

            if (splitChunks == null || splitChunks.isEmpty()) {
                return errorResponse(
                        HttpStatus.BAD_REQUEST,
                        "No text chunks could be generated from the PDF");
            }

            chunks = new ArrayList<>();

            for (int i = 0; i < splitChunks.size(); i++) {
                Document chunk = splitChunks.get(i);

                if (chunk.getText() == null
                        || chunk.getText().isBlank()) {
                    continue;
                }

                Map<String, Object> metadata =
                        new HashMap<>(chunk.getMetadata());

                metadata.put("source", filename);
                metadata.put("document_hash", documentHash);
                metadata.put("chunk_index", i);
                metadata.put("total_chunks", splitChunks.size());

                chunks.add(new Document(
                        documentHash + "-" + i,
                        chunk.getText(),
                        metadata));
            }

            if (chunks.isEmpty()) {
                return errorResponse(
                        HttpStatus.BAD_REQUEST,
                        "No usable text chunks could be generated");
            }

        } catch (Exception exception) {
            logger.warn(
                    "Failed to read or split PDF: {}",
                    filename,
                    exception);

            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "The PDF could not be read or processed");
        }

        // 7. Register the document as PROCESSING in MySQL.
        try {
            documentService.saveDocument(
                    filename,
                    documentHash,
                    "PROCESSING");

        } catch (DataIntegrityViolationException exception) {
            logger.warn(
                    "Document already exists or violates a database "
                            + "constraint: {}",
                    filename);

            return errorResponse(
                    HttpStatus.CONFLICT,
                    "This PDF already exists or could not be registered");

        } catch (Exception exception) {
            logger.error(
                    "Failed to save document metadata: {}",
                    filename,
                    exception);

            return errorResponse(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Failed to save document metadata");
        }

        // 8. Store chunks in ChromaDB.
        try {
            vectorStoreService.storeChunks(chunks);

        } catch (Exception vectorException) {
            logger.error(
                    "Failed to store PDF chunks in ChromaDB: {}",
                    filename,
                    vectorException);

            // Attempt to remove any partially stored vectors.
            try {
                vectorStoreService.deleteChunksByDocumentHash(
                        documentHash);

                documentService.deleteDocumentRecordOnly(
                        documentHash);

            } catch (Exception cleanupException) {
                logger.error(
                        "Cleanup failed for document hash {}. "
                                + "Marking CLEANUP_PENDING.",
                        documentHash,
                        cleanupException);

                try {
                    documentService.updateStatus(
                            documentHash,
                            "CLEANUP_PENDING");

                } catch (Exception statusException) {
                    logger.error(
                            "Could not persist CLEANUP_PENDING "
                                    + "for hash {}",
                            documentHash,
                            statusException);
                }

                vectorException.addSuppressed(cleanupException);
            }

            return errorResponse(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not index the PDF. Cleanup was attempted; "
                            + "check application logs if cleanup failed.");
        }

        // 9. Mark READY only after vector storage succeeds.
        try {
            documentService.updateStatus(
                    documentHash,
                    "READY");

        } catch (Exception statusException) {
            logger.error(
                    "Vectors were stored but READY status update failed "
                            + "for hash {}",
                    documentHash,
                    statusException);

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "error",
                            "The PDF was indexed, but its status could "
                                    + "not be updated. Reconciliation "
                                    + "is required.",
                            "documentHash",
                            documentHash));
        }

        // 10. Return success only after indexing and status update.
        Map<String, Object> response = new HashMap<>();

        response.put(
                "message",
                "PDF uploaded and indexed successfully");

        response.put("filename", filename);
        response.put("documentHash", documentHash);
        response.put("totalChunks", chunks.size());
        response.put("status", "READY");

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    /**
     * Checks whether the uploaded content starts with a PDF signature.
     */
    private boolean hasPdfSignature(byte[] fileBytes) {
        if (fileBytes == null || fileBytes.length < 5) {
            return false;
        }

        return fileBytes[0] == '%'
                && fileBytes[1] == 'P'
                && fileBytes[2] == 'D'
                && fileBytes[3] == 'F'
                && fileBytes[4] == '-';
    }

    /**
     * Removes path components from client-supplied filenames.
     */
    private String sanitizeFilename(String originalFilename) {
        String normalized = originalFilename.replace('\\', '/');

        int lastSlash = normalized.lastIndexOf('/');

        if (lastSlash >= 0) {
            normalized = normalized.substring(lastSlash + 1);
        }

        return normalized.trim();
    }

    /**
     * Calculates the SHA-256 hash of the uploaded file.
     */
    private String calculateSha256(byte[] fileBytes)
            throws NoSuchAlgorithmException {

        MessageDigest digest = MessageDigest.getInstance("SHA-256");

        byte[] hashBytes = digest.digest(fileBytes);

        return HexFormat.of().formatHex(hashBytes);
    }

    /**
     * Builds a consistent JSON error response.
     */
    private ResponseEntity<Map<String, Object>> errorResponse(
            HttpStatus status,
            String message) {

        return ResponseEntity.status(status).body(
                Map.of("error", message));
    }

    /**
     * Handles upload-size errors raised before the controller method runs.
     */
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSizeExceeded(
            MaxUploadSizeExceededException exception) {

        return errorResponse(
                HttpStatus.PAYLOAD_TOO_LARGE,
                "The uploaded file exceeds the allowed size");
    }
}
