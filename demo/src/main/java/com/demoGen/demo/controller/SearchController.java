
package com.demoGen.demo.controller;

import com.demoGen.demo.entity.Document;
import com.demoGen.demo.repository.DocumentRepository;
import com.demoGen.demo.service.VectorStoreService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    private final VectorStoreService vectorStoreService;
    private final DocumentRepository documentRepository;

    public SearchController(
            VectorStoreService vectorStoreService,
            DocumentRepository documentRepository) {
        this.vectorStoreService = vectorStoreService;
        this.documentRepository = documentRepository;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> search(
            @RequestParam("query") String query) {

        if (query == null || query.isBlank()) {
            throw new IllegalArgumentException(
                    "Search query must not be empty");
        }

        String cleanQuery = query.trim();

        // Get hashes of documents marked READY in MySQL.
        Set<String> readyHashes = documentRepository
                .findByStatus("READY")
                .stream()
                .map(Document::getDocumentHash)
                .collect(Collectors.toSet());

        // Retrieve similar chunks from ChromaDB.
      // Search only chunks belonging to READY documents.
List<org.springframework.ai.document.Document> results;

if (readyHashes.isEmpty()) {
    results = List.of();
} else {
    String filterExpression = "document_hash in ["
            + readyHashes.stream()
                    .map(hash -> "'" + hash + "'")
                    .collect(Collectors.joining(", "))
            + "]";

    results = vectorStoreService.searchChunks(
            cleanQuery, filterExpression);
}

        // Keep only chunks belonging to READY documents.
        List<Map<String, Object>> matches = results == null
                ? List.of()
                : results.stream()
                    .filter(document -> {
                        Object hash = document.getMetadata()
                                .get("document_hash");

                        return hash != null
                                && readyHashes.contains(hash.toString());
                    })
                    .map(document -> {
                        Map<String, Object> item =
                                new LinkedHashMap<>();

                        item.put("content", document.getText());
                        item.put("metadata", document.getMetadata());

                        return item;
                    })
                    .toList();

        // Build the API response.
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("query", cleanQuery);
        response.put("totalResults", matches.size());
        response.put("results", matches);

        return ResponseEntity.ok(response);
    }
}
