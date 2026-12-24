
package com.demoGen.demo.controller;

import com.demoGen.demo.service.RagService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/rag")
public class RagController {

    private final RagService ragService;

    public RagController(RagService ragService) {
        this.ragService = ragService;
    }

    @PostMapping("/ask")
    public ResponseEntity<Map<String, Object>> askQuestion(
            @RequestBody Map<String, String> request) {

        if (request == null
                || request.get("question") == null
                || request.get("question").isBlank()) {
            throw new IllegalArgumentException(
                    "Question must not be empty");
        }

        String question = request.get("question").trim();

        String conversationId = request.get("conversationId");

        if (conversationId == null || conversationId.isBlank()) {
            conversationId = UUID.randomUUID().toString();
        } else {
            conversationId = conversationId.trim();
        }

        if (conversationId.length() > 100) {
            throw new IllegalArgumentException(
                    "Conversation ID must not exceed 100 characters");
        }

        Map<String, Object> response =
                ragService.askQuestion(question, conversationId);

        return ResponseEntity.ok(response);
    }
}
