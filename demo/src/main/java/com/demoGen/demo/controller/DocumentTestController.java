
package com.demoGen.demo.controller;

import com.demoGen.demo.service.DocumentService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents/test")
public class DocumentTestController {

    private final DocumentService documentService;

    public DocumentTestController(DocumentService documentService) {
        this.documentService = documentService;
    }

    @PostMapping
    public Map<String, Object> testMySQL() {
        String hash = UUID.randomUUID()
                .toString()
                .replace("-", "")
                .repeat(2);

        var document = documentService.saveDocument(
                "mysql-connection-test.pdf",
                hash
        );

        return Map.of(
                "message", "Spring Boot connected to MySQL successfully",
                "documentId", document.getId(),
                "filename", document.getFilename(),
                "saved", true
        );
    }
}
