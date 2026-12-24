
package com.demoGen.demo.controller;

import com.demoGen.demo.service.EmbeddingService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/embeddings")
public class EmbeddingController {

    private final EmbeddingService embeddingService;

    public EmbeddingController(EmbeddingService embeddingService) {
        this.embeddingService = embeddingService;
    }

    @PostMapping
    public Map<String, Object> generateEmbedding(
            @RequestBody Map<String, String> request) {

        String text = request.get("text");
        float[] vector = embeddingService.generateEmbedding(text);

        return Map.of(
                "text", text,
                "dimensions", vector.length,
                "embeddingPreview", java.util.Arrays.copyOf(vector, 5)
        );
    }
}
