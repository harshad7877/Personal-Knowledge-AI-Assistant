
package com.demoGen.demo.controller;

import com.demoGen.demo.entity.Document;
import com.demoGen.demo.service.DocumentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/documents")
public class DocumentListController {

    private final DocumentService documentService;

    public DocumentListController(DocumentService documentService) {
        this.documentService = documentService;
    }

    // Get all uploaded documents
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllDocuments() {

        List<Map<String, Object>> documents =
                documentService.findAllDocuments()
                        .stream()
                        .map(document -> {
                            Map<String, Object> item =
                                    new LinkedHashMap<>();

                            item.put("id", document.getId());
                            item.put("filename", document.getFilename());
                            item.put(
                                    "documentHash",
                                    document.getDocumentHash());
                            item.put(
                                    "uploadedAt",
                                    document.getUploadedAt());
                            item.put("status", document.getStatus());

                            return item;
                        })
                        .toList();

        return ResponseEntity.ok(documents);
    }

    // Delete a document and its associated vectors
    @DeleteMapping("/{hash}")
    public ResponseEntity<Map<String, Object>> deleteDocument(
            @PathVariable("hash") String hash) {

        boolean deleted = documentService.deleteDocument(hash);

        if (!deleted) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of(
                            "error", "Document not found",
                            "documentHash", hash));
        }

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Document and its vectors deleted successfully",
                        "documentHash", hash));
    }
}
