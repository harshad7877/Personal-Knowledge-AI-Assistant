
package com.demoGen.demo.service;

import java.util.List;

import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

@Service
public class VectorStoreService {

    private final VectorStore vectorStore;

    public VectorStoreService(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    public void storeChunks(List<Document> chunks) {
        if (chunks == null || chunks.isEmpty()) {
            throw new IllegalArgumentException(
                    "Document chunks must not be empty");
        }

        vectorStore.add(chunks);
    }

    public List<Document> searchChunks(String query) {
        if (query == null || query.isBlank()) {
            throw new IllegalArgumentException(
                    "Search query must not be empty");
        }

        SearchRequest searchRequest = SearchRequest.builder()
                .query(query)
                .topK(3)
                .similarityThreshold(0.65)
                .build();

        return vectorStore.similaritySearch(searchRequest);
    }

    public List<Document> searchChunks(String query, String filterExpression) {
        if (query == null || query.isBlank()) {
            throw new IllegalArgumentException(
                    "Search query must not be empty");
        }

        if (filterExpression == null || filterExpression.isBlank()) {
            throw new IllegalArgumentException(
                    "Filter expression must not be empty");
        }

        SearchRequest searchRequest = SearchRequest.builder()
                .query(query)
                .topK(3)
                .similarityThreshold(0.65)
                .filterExpression(filterExpression)
                .build();

        return vectorStore.similaritySearch(searchRequest);
    }

    public void deleteChunksByDocumentHash(String documentHash) {
    if (documentHash == null || documentHash.isBlank()) {
        throw new IllegalArgumentException(
                "Document hash must not be empty");
    }

    if (!documentHash.matches("[a-fA-F0-9]{64}")) {
        throw new IllegalArgumentException(
                "Document hash must be a valid SHA-256 hash");
    }

    String filter = "document_hash == '" + documentHash + "'";
    vectorStore.delete(filter);
}
}
